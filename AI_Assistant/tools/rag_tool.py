from langchain.tools import tool
from ..rag.vector_db import vector_store

@tool

def rag_search(query:str)->str:
    """
        Search the uploaded PDF documents for relevant information.
    Use this tool when the user asks questions about uploaded documents.
    """

    retriever=vector_store.as_retriever(
        search_kwargs={"k":3}
    )

    documents=retriever.invoke(query)

    if not documents:
        return "no relevent information found in the uploaded documents"

    content = "\n\n".join(document.page_content for document in documents)

    return content




