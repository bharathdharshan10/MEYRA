import os
import json

from pathlib import Path
from langchain.tools import tool
from dotenv import load_dotenv
from langchain_tavily import TavilySearch


ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)

tavily_api_key = os.getenv("TAVILY_API_KEY")
if not tavily_api_key:
    raise RuntimeError("TAVILY_API_KEY is missing. Add it to AI_Assistant/.env.")

search = TavilySearch(
    max_results=3,
    tavily_api_key=tavily_api_key,
)


@tool
def web_search(query:str)->list:
    """
    search the internet for current information.
    use this tool when the user asks about recent events,
    current information,or topics requring web search.
    """
    results=search.invoke({
        "query":query
    })
    structured_results = []


    for result in results["results"]:
        structured_results.append({
            "title":result.get("title"),
            "url":result.get("url"),
            "content":str(result.get("content") or "")[:500]
        })

    return structured_results







