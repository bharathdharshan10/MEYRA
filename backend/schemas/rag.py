from pydantic import BaseModel, Field


class RagQueryRequest(BaseModel):
    question: str = Field(min_length=1, max_length=10_000)
    document_id: str = Field(min_length=1)
    conversation_id: str = Field(min_length=1)


class SearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=2_000)
    conversation_id: str | None = Field(default=None, min_length=1)
