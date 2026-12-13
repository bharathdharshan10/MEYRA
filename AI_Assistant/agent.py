
import os
from pathlib import Path
from collections.abc import Callable
from functools import partial

from dotenv import load_dotenv

from langchain_groq import ChatGroq
from langchain.agents import create_agent
from langchain.agents.middleware import (
    AgentMiddleware,
    ModelRequest,
    ModelResponse,
)
from langchain_core.messages import trim_messages
from langchain_core.messages.utils import count_tokens_approximately

from .tools.rag_tool import rag_search
from .tools.web_search import web_search


ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)

MAX_PROMPT_TOKENS = 2000
MAX_COMPLETION_TOKENS = 512


class PromptBudgetMiddleware(AgentMiddleware):

    def wrap_model_call(
        self,
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse],
    ) -> ModelResponse:

        messages = trim_messages(
            request.messages,
            max_tokens=MAX_PROMPT_TOKENS,
            token_counter=partial(
                count_tokens_approximately,
                chars_per_token=3,
                tools=request.tools,
            ),
            strategy="last",
            start_on="human",
        )

        return handler(request.override(messages=messages))


llm = ChatGroq(
    model="openai/gpt-oss-120b",
    temperature=0,
    groq_api_key=os.getenv("GROQ_API_KEY"),
    max_tokens=MAX_COMPLETION_TOKENS,
)


tools = [
    rag_search,
    web_search,
]


SYSTEM_PROMPT = """
You are a helpful AI research assistant.

You have access to two tools:

1. rag_search:
   Search information from uploaded PDF documents.

2. web_search:
   Search the internet.

Instructions:
- Use RAG for uploaded document questions.
- Use web search for current information.
- Use both when necessary.
- Remember previous conversation messages.
- Never invent information.
- Include relevant source URLs.
- Give clear answers.
"""


def build_agent(checkpointer):

    agent = create_agent(
        model=llm,
        tools=tools,
        system_prompt=SYSTEM_PROMPT,
        middleware=[PromptBudgetMiddleware()],
        checkpointer=checkpointer,
    )

    return agent
