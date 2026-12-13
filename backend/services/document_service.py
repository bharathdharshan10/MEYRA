from datetime import datetime, timezone
from io import BytesIO
from pathlib import Path
from uuid import uuid4

from langchain_chroma import Chroma
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader
from pypdf.errors import PdfReadError

from AI_Assistant.rag.embedding import embeddings
from backend.services.database import PROJECT_ROOT, get_connection


UPLOAD_DIRECTORY = PROJECT_ROOT / "AI_Assistant" / "data" / "user_uploads"
VECTOR_DIRECTORY = PROJECT_ROOT / "AI_Assistant" / "data" / "uploads_chroma"
UPLOAD_DIRECTORY.mkdir(parents=True, exist_ok=True)
VECTOR_DIRECTORY.mkdir(parents=True, exist_ok=True)


def _vector_store(collection_name):
    return Chroma(
        collection_name=collection_name,
        embedding_function=embeddings,
        persist_directory=str(VECTOR_DIRECTORY),
    )


def create_document(user_id, conversation_id, filename, content):
    try:
        reader = PdfReader(BytesIO(content))
        page_count = len(reader.pages)
    except PdfReadError as error:
        raise ValueError("The uploaded file is not a readable PDF.") from error
    if page_count == 0:
        raise ValueError("The PDF does not contain any readable pages.")

    document_id = str(uuid4())
    collection_name = f"doc_{uuid4().hex}"
    user_directory = UPLOAD_DIRECTORY / user_id
    user_directory.mkdir(parents=True, exist_ok=True)
    file_path = user_directory / f"{document_id}.pdf"
    file_path.write_bytes(content)

    store = None
    persisted = False
    try:
        documents = PyPDFLoader(str(file_path)).load()
        chunks = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=50,
        ).split_documents(documents)
        if not chunks:
            raise ValueError("The PDF does not contain searchable text.")

        for chunk in chunks:
            chunk.metadata["document_id"] = document_id
            chunk.metadata["filename"] = filename

        store = _vector_store(collection_name)
        store.add_documents(chunks)

        now = datetime.now(timezone.utc).isoformat()
        with get_connection() as connection:
            connection.execute(
                """
                INSERT INTO documents
                (document_id, user_id, conversation_id, filename, file_path,
                 collection_name, page_count, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    document_id,
                    user_id,
                    conversation_id,
                    filename,
                    str(file_path),
                    collection_name,
                    page_count,
                    now,
                ),
            )

        persisted = True
        return {
            "document_id": document_id,
            "conversation_id": conversation_id,
            "filename": filename,
            "pages": page_count,
        }
    finally:
        if not persisted:
            file_path.unlink(missing_ok=True)
            if store is not None:
                store.delete_collection()


def search_document(document, question, limit=4):
    return _vector_store(document["collection_name"]).similarity_search(
        question,
        k=limit,
    )


def delete_conversation_documents(conversation_id, user_id):
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT document_id, file_path, collection_name
            FROM documents
            WHERE conversation_id = ? AND user_id = ?
            """,
            (conversation_id, user_id),
        ).fetchall()

    for row in rows:
        _vector_store(row["collection_name"]).delete_collection()
        Path(row["file_path"]).unlink(missing_ok=True)
