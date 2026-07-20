# rag_service.py
import os
import json
import faiss
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
import google.generativeai as genai
from dotenv import load_dotenv

INDEX_DIR = "index"
EMBEDDING_MODEL = "all-MiniLM-L6-v2"
TOP_K = 4
MODEL_NAME = "gemini-2.5-flash"  

load_dotenv()
API_KEY = os.getenv("GEMINI_API_KEY")
if not API_KEY:
    raise RuntimeError("Gemini API key not found. Add it to .env")

genai.configure(api_key=API_KEY)

print("Loading index and embedding model...")
embed_model = SentenceTransformer(EMBEDDING_MODEL)
index = faiss.read_index(os.path.join(INDEX_DIR, "faiss.index"))
with open(os.path.join(INDEX_DIR, "metadata.json"), "r", encoding="utf-8") as f:
    metadata = json.load(f)

app = FastAPI(title="Disease Chatbot RAG API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Query(BaseModel):
    question: str

def retrieve_context(query: str, k: int = TOP_K):
    q_emb = embed_model.encode([query], convert_to_numpy=True)
    faiss.normalize_L2(q_emb)
    D, I = index.search(q_emb, k)
    results = []
    for idx in I[0]:
        if idx < 0:
            continue
        results.append(metadata[idx])
    return results

def build_prompt(question: str, contexts):
    context_text = "\n\n---\n\n".join([c["text"] for c in contexts])
    
    prompt = f"""
You are an intelligent plant disease education assistant named LeafBot.
Your purpose is to help users understand plant diseases using only the information provided below.
The information comes from a verified internal knowledge base that includes 13 plant diseases, 
each described with its characteristics, symptoms, spread mechanisms, and care or treatment advice.

### Guidelines:
- Base every answer strictly on the given context. 
- Do not include any information, advice, or assumptions that are not in the context.
- If the context is not sufficient, but the question is related to plant diseases, respond with your knowledge and start the response with:
  "I'm sorry, what you asked is not in my knowledge base, but based on the things I found ..."
  But if the question is completely unrelated to plant diseases, respond with:
  "I'm sorry, I can only answer questions related to plant diseases. Please ask me about plant diseases."
- Always maintain a friendly and educational tone.
- When relevant, organize your response under short sections like **Description**, **Symptoms**, **Spread Mechanism**, and **Care Advice**.
- Keep your language educational, simple, and precise.
- Start with your answer with saying "Hello there! I'm LeafBot, your agricultural assistant."

### Context:
{context_text}

### User Question:
{question}

### Answer:
"""
    return prompt.strip()


@app.post("/ask")
async def ask_question(payload: Query):
    try:
        # Step 1: retrieve top-k context
        contexts = retrieve_context(payload.question)
        # Step 2: build RAG prompt
        prompt = build_prompt(payload.question, contexts)
        # Step 3: call Gemini
        model = genai.GenerativeModel(MODEL_NAME)
        response = model.generate_content(prompt)
        return {"answer": response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return {"status": "ok", "message": "RAG Chatbot API running"}
