import os
import glob
import json
from pathlib import Path
from sentence_transformers import SentenceTransformer
import faiss
import numpy as np
from markdown import markdown
import re

DATA_DIR = "data"
INDEX_DIR = "index"
EMBEDDING_MODEL = "all-MiniLM-L6-v2"
CHUNK_SIZE = 1000   
CHUNK_OVERLAP = 500

os.makedirs(INDEX_DIR, exist_ok=True)

model = SentenceTransformer(EMBEDDING_MODEL)

def clean_text(md_text):
    text = re.sub(r'`{3}.*?`{3}', '', md_text, flags=re.S)
    text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', text)
    text = re.sub(r'#+ ', '', text)
    return text.strip()

def chunk_text(text, size=CHUNK_SIZE, overlap=CHUNK_OVERLAP):
    chunks = []
    start = 0
    while start < len(text):
        end = start + size
        chunk = text[start:end]
        chunks.append(chunk.strip())
        start = end - overlap
        if start < 0:
            start = 0
    return chunks

docs = []
for path in glob.glob(os.path.join(DATA_DIR, "*.md")):
    name = os.path.basename(path)
    with open(path, "r", encoding="utf-8") as f:
        md = f.read()
    txt = clean_text(md)
    chunks = chunk_text(txt)
    for i, chunk in enumerate(chunks):
        docs.append({
            "source": name,
            "chunk_id": f"{name}__{i}",
            "text": chunk
        })

texts = [d["text"] for d in docs]
embs = model.encode(texts, show_progress_bar=True, convert_to_numpy=True)

d = embs.shape[1]
index = faiss.IndexFlatIP(d)  
faiss.normalize_L2(embs)
index.add(embs)

with open(os.path.join(INDEX_DIR, "metadata.json"), "w", encoding="utf-8") as f:
    json.dump(docs, f, ensure_ascii=False, indent=2)

faiss.write_index(index, os.path.join(INDEX_DIR, "faiss.index"))
print("Ingest complete. Saved to", INDEX_DIR)
