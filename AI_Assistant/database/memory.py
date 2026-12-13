from pathlib import Path
from langgraph.checkpoint.sqlite import SqliteSaver


DB_PATH=(
    Path(__file__).resolve().parent
    /"data"
    /"assistant_memory.sqlite"
)

DB_PATH.parent.mkdir(parents=True,exist_ok=True)

def sqlite_memory():
    """
    Creates a persistent SQLite checkpointer.
    """

    return SqliteSaver.from_conn_string(str(DB_PATH))
