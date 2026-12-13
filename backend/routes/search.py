from fastapi import APIRouter, Depends, HTTPException

from AI_Assistant.agent import llm
from AI_Assistant.tools.web_search import web_search
from backend.routes.auth import current_user
from backend.schemas.rag import SearchRequest
from backend.services.conversation_service import (
    add_message,
    create_conversation,
    get_conversation,
    update_conversation_time,
    update_conversation_title,
)


router = APIRouter(prefix="/api/search", tags=["Web search"])


@router.post("/web")
def search_web(data: SearchRequest, user=Depends(current_user)):
    query = data.query.strip()
    if not query:
        raise HTTPException(status_code=422, detail="Search query cannot be empty.")

    user_id = user["user_id"]
    conversation = (
        get_conversation(data.conversation_id, user_id)
        if data.conversation_id
        else None
    )
    if data.conversation_id and conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    if conversation is None:
        conversation = create_conversation(user_id, query[:60])
    elif conversation["title"] == "New conversation":
        update_conversation_title(data.conversation_id, user_id, query[:60])
    conversation_id = conversation["conversation_id"]

    results = web_search.invoke({"query": query})
    sources = [
        {
            "title": item.get("title") or item.get("url") or "Web source",
            "url": item.get("url"),
        }
        for item in results
        if isinstance(item, dict)
    ]
    excerpts = "\n\n".join(
        f"Title: {item.get('title', '')}\nURL: {item.get('url', '')}\n"
        f"Content: {item.get('content', '')}"
        for item in results
        if isinstance(item, dict)
    )
    if excerpts:
        response = llm.invoke(
            "Answer the user's question using the web search results below. "
            "Do not add unsupported facts. Cite sources using their URLs.\n\n"
            f"Search results:\n{excerpts}\n\nQuestion: {query}"
        )
        answer = str(response.content)
    else:
        answer = "The web search did not return any results."

    add_message(conversation_id, "user", query)
    add_message(conversation_id, "assistant", answer, sources)
    update_conversation_time(conversation_id, user_id)
    return {
        "answer": answer,
        "conversation_id": conversation_id,
        "sources": sources,
    }
