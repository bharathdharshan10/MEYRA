import os

from dotenv import load_dotenv
from langchain_groq import ChatGroq
from rag.retriver import retrieve

load_dotenv()
groq_api_key = os.getenv("GROQ_API_KEY")

if not groq_api_key:
    raise RuntimeError("GROQ_API_KEY is missing. Add it to AI_Assistant/.env.")

llm = ChatGroq(
    model="openai/gpt-oss-120b",
    temperature=0,
    groq_api_key=groq_api_key,
)

question = input("ASK THE QUESTION: ").strip()

if question:
    answer = retrieve(question, llm)
    print("=================== AI ANSWER =================")
    print(answer)
else:
    print("Please enter a question.")