from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(
        min_length=1,
        description="User message"
    )

    conversation_id: str | None = Field(default=None, min_length=1)


class ChatResponse(BaseModel):
    answer: str
    conversation_id: str