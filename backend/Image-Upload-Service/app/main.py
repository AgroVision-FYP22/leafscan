from fastapi import FastAPI
from app.routes import upload
from fastapi.middleware.cors import CORSMiddleware

import logging
logging.basicConfig(level=logging.DEBUG)
app = FastAPI(title="Image Upload Service")

origins = [
    "https://0hffhpwh-5173.inc1.devtunnels.ms",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://10.10.13.192:5173",
    "http://127.0.0.1:8000",
    "http://127.0.0.1:8001",
    "http://127.0.0.1:8002",
    "http://127.0.0.1:8003",
    "http://127.0.0.1:8004",
    "http://127.0.0.1:8005",
    "http://127.0.0.1:8006",
    "http://127.0.0.1:8007",
    "http://127.0.0.1:8400",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"],
)
@app.get("/health")
async def health_check():
    return {"status": "API Gateway is up and running"}
app.include_router(upload.router, prefix="/api/v1", tags=["upload"])
