def prompt_with_context(question: str, context: str) -> str:
    return f"""
You are a helpful assistant.
Answer using only the given context.
If the answer is unavailable, say you don't know.

Context:
{context}

Question:
{question}

Answer:
"""


def retrieve(question: str, llm) -> str:
    from .vector_db import vector_store

    retriever = vector_store.as_retriever(search_kwargs={"k": 3})
    documents = retriever.invoke(question)
    context = "\n\n".join(document.page_content for document in documents)
    prompt = prompt_with_context(question, context)
    response = llm.invoke(prompt)
    return str(response.content)