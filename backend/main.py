
from contextlib import asynccontextmanager
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from AI_Assistant.agent import build_agent
from AI_Assistant.database.memory import sqlite_memory

from backend.routes.auth import router as auth_router
from backend.routes.chat import router as chat_router
from backend.routes.conversation import router as conversation_router
from backend.routes.rag import router as rag_router
from backend.routes.search import router as search_router


@asynccontextmanager
async def lifespan(app: FastAPI):

    print("Starting Personal AI Agent...")

    with sqlite_memory() as checkpointer:

        app.state.checkpointer = checkpointer
        app.state.agent = build_agent(checkpointer)

        print("AI Agent initialized successfully!")

        yield

    print("AI Agent stopped.")


app = FastAPI(
    title="Personal AI Assistant",
    description="Backend for my personal AI agent",
    version="1.0.0",
    lifespan=lifespan
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(chat_router)
app.include_router(conversation_router)
app.include_router(rag_router)
app.include_router(search_router)


@app.get("/")
def home():
    return {
        "message": "Personal AI Assistant is running!"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }
