from fastapi import APIRouter, Depends, HTTPException, Request

from backend.routes.auth import current_user
from backend.schemas.chat import ChatRequest, ChatResponse
from backend.services.agent_service import get_agent_response
from backend.services.conversation_service import (
    add_message,
    create_conversation,
    get_conversation,
    update_conversation_time,
    update_conversation_title,
)


router = APIRouter(prefix="/api", tags=["Chat"])


@router.post("/chat", response_model=ChatResponse)
def chat(data: ChatRequest, request: Request, user=Depends(current_user)):
    message = data.message.strip()
    if not message:
        raise HTTPException(status_code=422, detail="Message cannot be empty.")

    conversation = (
        get_conversation(data.conversation_id, user["user_id"])
        if data.conversation_id
        else None
    )
    if data.conversation_id and conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    if conversation is None:
        conversation = create_conversation(user["user_id"], message[:60])
    elif conversation["title"] == "New conversation":
        update_conversation_title(
            data.conversation_id,
            user["user_id"],
            message[:60],
        )

    conversation_id = conversation["conversation_id"]
    add_message(conversation_id, "user", message)
    answer = get_agent_response(
        agent=request.app.state.agent,
        message=message,
        conversation_id=conversation_id,
    )
    add_message(conversation_id, "assistant", answer)
    update_conversation_time(conversation_id, user["user_id"])
    return ChatResponse(answer=answer, conversation_id=conversation_id)
