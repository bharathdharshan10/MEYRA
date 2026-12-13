import base64
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from uuid import uuid4

from backend.services.database import DB_PATH, get_connection


PASSWORD_ITERATIONS = 310_000
TOKEN_LIFETIME_SECONDS = 12 * 60 * 60


def _b64encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).rstrip(b"=").decode("ascii")


def _b64decode(value: str) -> bytes:
    return base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))


def _signing_key() -> bytes:
    configured_key = os.getenv("JWT_SECRET_KEY")
    if configured_key:
        key = configured_key.encode("utf-8")
        if len(key) < 32:
            raise RuntimeError("JWT_SECRET_KEY must contain at least 32 bytes.")
        return key

    key_path = DB_PATH.parent / ".jwt_signing_key"
    try:
        descriptor = os.open(
            key_path,
            os.O_CREAT | os.O_EXCL | os.O_WRONLY,
            0o600,
        )
    except FileExistsError:
        key = key_path.read_bytes()
    else:
        key = secrets.token_bytes(32)
        with os.fdopen(descriptor, "wb") as key_file:
            key_file.write(key)
    if len(key) < 32:
        raise RuntimeError(f"JWT signing key at {key_path} is invalid.")
    return key


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, PASSWORD_ITERATIONS
    )
    return f"pbkdf2_sha256${PASSWORD_ITERATIONS}${_b64encode(salt)}${_b64encode(digest)}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algorithm, iterations, salt, expected = stored_hash.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        actual = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            _b64decode(salt),
            int(iterations),
        )
        return hmac.compare_digest(actual, _b64decode(expected))
    except (ValueError, TypeError):
        return False


def create_access_token(user_id: str) -> str:
    now = int(time.time())
    header = _b64encode(json.dumps({"alg": "HS256", "typ": "JWT"}).encode("utf-8"))
    payload = _b64encode(
        json.dumps(
            {
                "sub": user_id,
                "iat": now,
                "exp": now + TOKEN_LIFETIME_SECONDS,
            },
            separators=(",", ":"),
        ).encode("utf-8")
    )
    signing_input = f"{header}.{payload}".encode("ascii")
    signature = hmac.new(_signing_key(), signing_input, hashlib.sha256).digest()
    return f"{header}.{payload}.{_b64encode(signature)}"


def get_user_id_from_token(token: str) -> str | None:
    try:
        header, payload, signature = token.split(".")
        signing_input = f"{header}.{payload}".encode("ascii")
        expected = hmac.new(_signing_key(), signing_input, hashlib.sha256).digest()
        if not hmac.compare_digest(expected, _b64decode(signature)):
            return None

        header_data = json.loads(_b64decode(header))
        payload_data = json.loads(_b64decode(payload))
        if header_data.get("alg") != "HS256":
            return None
        if int(payload_data.get("exp", 0)) <= int(time.time()):
            return None
        subject = payload_data.get("sub")
        return subject if isinstance(subject, str) and subject else None
    except (ValueError, TypeError, json.JSONDecodeError):
        return None


def get_user_by_id(user_id: str):
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT user_id, full_name, email, created_at
            FROM users WHERE user_id = ?
            """,
            (user_id,),
        ).fetchone()
    return dict(row) if row else None


def get_user_by_email(email: str):
    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM users WHERE email = ?",
            (email,),
        ).fetchone()
    return dict(row) if row else None


def create_user(full_name: str, email: str, password: str):
    from datetime import datetime, timezone

    user_id = str(uuid4())
    now = datetime.now(timezone.utc).isoformat()
    password_hash = hash_password(password)
    try:
        with get_connection() as connection:
            connection.execute(
                """
                INSERT INTO users (user_id, full_name, email, password_hash, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (user_id, full_name, email, password_hash, now),
            )
    except sqlite3.IntegrityError:
        return None
    return get_user_by_id(user_id)


def authenticate_user(email: str, password: str):
    user = get_user_by_email(email)
    if not user:
        return None
    if not verify_password(password, user["password_hash"]):
        return None
    return {
        "user_id": user["user_id"],
        "full_name": user["full_name"],
        "email": user["email"],
        "created_at": user["created_at"],
    }
