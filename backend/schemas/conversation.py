
from pydantic import BaseModel
from typing import Optional


class ConversationCreate(BaseModel):
    title: Optional[str] = "New conversation"


class ConversationResponse(BaseModel):
    conversation_id: str
    title: str
    created_at: str
    updated_at: str


class ConversationListResponse(BaseModel):
    conversations: list[ConversationResponse]
