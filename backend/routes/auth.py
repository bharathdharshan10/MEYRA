import re
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from backend.schemas.auth import AuthResponse, LoginRequest, RegisterRequest, UserResponse
from backend.services.auth_service import (
    authenticate_user,
    create_access_token,
    create_user,
    get_user_by_id,
    get_user_id_from_token,
)


router = APIRouter(prefix="/api/auth", tags=["Authentication"])
bearer_scheme = HTTPBearer(auto_error=False)
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def current_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Depends(bearer_scheme),
    ],
):
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user_id = get_user_id_from_token(credentials.credentials)
    user = get_user_by_id(user_id) if user_id else None
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


def _user_response(user):
    return UserResponse(
        id=user["user_id"],
        email=user["email"],
        full_name=user["full_name"],
    )


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(data: RegisterRequest):
    email = data.email.strip().lower()
    full_name = data.full_name.strip()
    if not EMAIL_PATTERN.fullmatch(email):
        raise HTTPException(status_code=422, detail="Enter a valid email address.")
    if not full_name:
        raise HTTPException(status_code=422, detail="Full name cannot be empty.")

    user = create_user(full_name, email, data.password)
    if not user:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    return AuthResponse(
        access_token=create_access_token(user["user_id"]),
        user=_user_response(user),
    )


@router.post("/login", response_model=AuthResponse)
def login(data: LoginRequest):
    email = data.email.strip().lower()
    if not EMAIL_PATTERN.fullmatch(email):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    user = authenticate_user(email, data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    return AuthResponse(
        access_token=create_access_token(user["user_id"]),
        user=_user_response(user),
    )


@router.get("/me", response_model=UserResponse)
def me(user=Depends(current_user)):
    return _user_response(user)
