from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.mongodb import init_mongodb
from contextlib import asynccontextmanager
from app.config.opensearch import create_index
from app.logger import logging

@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await init_mongodb()
        logging.info("MongoDB initialized successfully.")
        create_index()
        logging.info("OpenSearch index created successfully.")
        yield
    except Exception as e:
        logging.error(f"Error initializing: {e}")
        raise

app = FastAPI(lifespan=lifespan)


origins = [
    "https://0hffhpwh-5173.inc1.devtunnels.ms",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://10.10.13.192:5173",
    "http://localhost:8081",
    "https://leafscan-21.netlify.app"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.routes import post,upload,comment,vote

app.include_router(post.router, prefix="/post")
app.include_router(upload.router, prefix="/upload")
app.include_router(comment.router, prefix="/comment")
app.include_router(vote.router, prefix="/vote")

@app.head("/")
async def headRoot():
    return {"message" : "Forum server is up and running"}
@app.get('/')
async def getRoot():
    return {"message" : "Forum server is up and running"}


# Allow running directly
if __name__ == "__main__":
    import os
    import uvicorn
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port)
