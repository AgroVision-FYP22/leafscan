from fastapi import FastAPI
from routes.history import router as history_router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="LeafScan API",
    description="API for LeafScan app",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8000", "http://localhost:5173", "http://localhost:8002"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"], 
)

@app.get("/health")
async def health_check():
    return {"status": "History service is up and running"}

app.include_router(history_router)
