
import json
from uuid import uuid4
from datetime import datetime, timezone

from backend.services.database import get_connection


def create_conversation(user_id, title="New conversation"):

    conversation_id = str(uuid4())

    now = datetime.now(timezone.utc).isoformat()

    with get_connection() as conn:

        conn.execute("""
            INSERT INTO conversations
            (conversation_id, user_id, title, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?)
        """, (conversation_id, user_id, title, now, now))

    return get_conversation(conversation_id, user_id)


def get_conversation(conversation_id, user_id):

    with get_connection() as conn:

        row = conn.execute("""
            SELECT * FROM conversations
            WHERE conversation_id = ? AND user_id = ?
        """, (conversation_id, user_id)).fetchone()

    return dict(row) if row else None


def list_conversations(user_id):

    with get_connection() as conn:

        rows = conn.execute("""
            SELECT * FROM conversations
            WHERE user_id = ?
            ORDER BY updated_at DESC
        """, (user_id,)).fetchall()

    return [dict(row) for row in rows]


def update_conversation_time(conversation_id, user_id):

    now = datetime.now(timezone.utc).isoformat()

    with get_connection() as conn:
        cursor = conn.execute("""
            UPDATE conversations
            SET updated_at = ?
            WHERE conversation_id = ? AND user_id = ?
        """, (now, conversation_id, user_id))

    return cursor.rowcount > 0


def update_conversation_title(conversation_id, user_id, title):
    with get_connection() as conn:
        cursor = conn.execute(
            """
            UPDATE conversations
            SET title = ?
            WHERE conversation_id = ? AND user_id = ?
            """,
            (title, conversation_id, user_id),
        )
    return cursor.rowcount > 0


def add_message(conversation_id, role, content, sources=None):
    message_id = str(uuid4())
    now = datetime.now(timezone.utc).isoformat()
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO messages
            (message_id, conversation_id, role, content, sources_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                message_id,
                conversation_id,
                role,
                content,
                json.dumps(sources or []),
                now,
            ),
        )
    return message_id


def list_messages(conversation_id):
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT message_id, role, content, sources_json, created_at
            FROM messages
            WHERE conversation_id = ?
            ORDER BY created_at, rowid
            """,
            (conversation_id,),
        ).fetchall()
    return [
        {
            "id": row["message_id"],
            "role": row["role"],
            "content": row["content"],
            "sources": json.loads(row["sources_json"]),
            "created_at": row["created_at"],
        }
        for row in rows
    ]


def delete_conversation(conversation_id, user_id):

    with get_connection() as conn:

        cursor = conn.execute("""
            DELETE FROM conversations
            WHERE conversation_id = ? AND user_id = ?
        """, (conversation_id, user_id))

    return cursor.rowcount > 0


def get_document(document_id, user_id):
    with get_connection() as conn:
        row = conn.execute(
            "SELECT * FROM documents WHERE document_id = ? AND user_id = ?",
            (document_id, user_id),
        ).fetchone()
    return dict(row) if row else None


def get_conversation_document(conversation_id, user_id):
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT document_id, filename, page_count
            FROM documents WHERE conversation_id = ? AND user_id = ?
            ORDER BY created_at DESC LIMIT 1
            """,
            (conversation_id, user_id),
        ).fetchone()
    return dict(row) if row else None
