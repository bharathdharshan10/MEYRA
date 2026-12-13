from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field

from backend.routes.auth import current_user
from backend.schemas.conversation import (
    ConversationCreate,
    ConversationListResponse,
    ConversationResponse,
)
from backend.services.conversation_service import (
    create_conversation,
    delete_conversation,
    get_conversation,
    get_conversation_document,
    list_conversations,
    list_messages,
    update_conversation_title,
)


router = APIRouter(prefix="/api/conversations", tags=["Conversations"])


class ConversationRename(BaseModel):
    title: str = Field(min_length=1, max_length=120)


@router.post(
    "",
    response_model=ConversationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_new_conversation(
    data: ConversationCreate,
    user=Depends(current_user),
):
    title = (data.title or "New conversation").strip() or "New conversation"
    return create_conversation(user["user_id"], title)


@router.get("", response_model=ConversationListResponse)
def get_all_conversations(user=Depends(current_user)):
    return {"conversations": list_conversations(user["user_id"])}


@router.get("/{conversation_id}")
def get_single_conversation(
    conversation_id: str,
    user=Depends(current_user),
):
    conversation = get_conversation(conversation_id, user["user_id"])
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    document = get_conversation_document(conversation_id, user["user_id"])
    return {
        **conversation,
        "messages": list_messages(conversation_id),
        "document_id": document["document_id"] if document else None,
        "document": (
            {
                "id": document["document_id"],
                "filename": document["filename"],
                "pages": document["page_count"],
            }
            if document
            else None
        ),
    }


@router.patch("/{conversation_id}")
def rename_conversation(
    conversation_id: str,
    data: ConversationRename,
    user=Depends(current_user),
):
    title = data.title.strip()
    if not title:
        raise HTTPException(status_code=422, detail="A non-empty title is required.")
    if not update_conversation_title(conversation_id, user["user_id"], title):
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return {"conversation_id": conversation_id, "title": title}


@router.delete("/{conversation_id}")
def remove_conversation(
    conversation_id: str,
    request: Request,
    user=Depends(current_user),
):
    if not get_conversation(conversation_id, user["user_id"]):
        raise HTTPException(status_code=404, detail="Conversation not found.")

    request.app.state.checkpointer.delete_thread(conversation_id)

    from backend.services.document_service import delete_conversation_documents

    delete_conversation_documents(conversation_id, user["user_id"])
    delete_conversation(conversation_id, user["user_id"])
    return {
        "message": "Conversation deleted successfully",
        "conversation_id": conversation_id,
    }
