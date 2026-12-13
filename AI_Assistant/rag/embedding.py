from langchain_huggingface import HuggingFaceEmbeddings


embeddings=HuggingFaceEmbeddings(
    model="sentence-transformers/all-MiniLM-l6-v2"
)

