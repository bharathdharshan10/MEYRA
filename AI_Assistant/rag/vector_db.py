from pathlib import Path

from langchain_chroma import Chroma

from .embedding import embeddings

vector_store = Chroma(
    embedding_function=embeddings,
    collection_name="romeo_collection",
    persist_directory=str(Path(__file__).resolve().parent.parent / "data" / "chroma_db"),
)
