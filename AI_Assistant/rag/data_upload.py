from pathlib import Path

from langchain_community.document_loaders import PyPDFLoader

pdf_path = Path(__file__).resolve().parent.parent / "data" / "romeo.pdf"
loader = PyPDFLoader(str(pdf_path))

documents = loader.load()
print("total pages:",len(documents))