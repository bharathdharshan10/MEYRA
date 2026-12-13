from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from AI_Assistant.agent import llm
from backend.routes.auth import current_user
from backend.schemas.rag import RagQueryRequest
from backend.services.conversation_service import (
    add_message,
    create_conversation,
    get_conversation,
    get_document,
    update_conversation_time,
)
from backend.services.document_service import create_document, search_document


router = APIRouter(prefix="/api/rag", tags=["Documents"])
MAX_PDF_BYTES = 25 * 1024 * 1024


@router.post("/upload")
async def upload_pdf(
    file: UploadFile = File(...),
    conversation_id: str | None = Form(default=None),
    user=Depends(current_user),
):
    filename = Path(file.filename or "").name
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=415, detail="Only PDF files are supported.")

    content = await file.read(MAX_PDF_BYTES + 1)
    if len(content) > MAX_PDF_BYTES:
        raise HTTPException(status_code=413, detail="PDFs must be 25 MB or smaller.")
    if not content:
        raise HTTPException(status_code=422, detail="The uploaded PDF is empty.")

    user_id = user["user_id"]
    conversation = (
        get_conversation(conversation_id, user_id)
        if conversation_id
        else None
    )
    if conversation_id and conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    if conversation is None:
        conversation = create_conversation(
            user_id,
            Path(filename).stem[:60] or "PDF conversation",
        )
    conversation_id = conversation["conversation_id"]

    try:
        return create_document(
            user_id,
            conversation_id,
            filename,
            content,
        )
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    finally:
        await file.close()


@router.post("/query")
def query_pdf(data: RagQueryRequest, user=Depends(current_user)):
    question = data.question.strip()
    if not question:
        raise HTTPException(status_code=422, detail="Question cannot be empty.")

    user_id = user["user_id"]
    conversation = get_conversation(data.conversation_id, user_id)
    document = get_document(data.document_id, user_id)
    if not conversation or not document or document["conversation_id"] != data.conversation_id:
        raise HTTPException(status_code=404, detail="Document or conversation not found.")

    matches = search_document(document, question)
    context = "\n\n".join(
        f"[Page {item.metadata.get('page', 0) + 1}]\n{item.page_content}"
        for item in matches
    )
    if context:
        response = llm.invoke(
            "Answer the question using only the PDF excerpts below. "
            "If the answer is not present, say so. Be concise.\n\n"
            f"PDF excerpts:\n{context}\n\nQuestion: {question}"
        )
        answer = str(response.content)
    else:
        answer = "I couldn't find relevant information in this PDF."

    sources = []
    seen_pages = set()
    for item in matches:
        page = item.metadata.get("page", 0) + 1
        if page not in seen_pages:
            seen_pages.add(page)
            sources.append({"title": f"{document['filename']} (p. {page})", "url": None})

    add_message(data.conversation_id, "user", question)
    add_message(data.conversation_id, "assistant", answer, sources)
    update_conversation_time(data.conversation_id, user_id)
    return {
        "answer": answer,
        "conversation_id": data.conversation_id,
        "sources": sources,
    }
