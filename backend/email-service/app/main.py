from fastapi import BackgroundTasks, FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from app.schema.emails import CommentEmailSchema, PredictionEmailSchema
from app.controllers.email import send_comment_email, send_prediction_email

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.head("/")
async def head_response():
    return {"message": "Service running", "data": None, "error": None}

@app.get("/health")
async def health_check():
    return {"message": "Service is up and running", "data": None, "error": None}

@app.post("/send/comment-update")
async def send_comment_update(email: CommentEmailSchema, background_tasks: BackgroundTasks, response:Response):
    return await send_comment_email(email, background_tasks)
    
@app.post("/send/prediction-update")
async def send_prediction_update(email: PredictionEmailSchema, background_tasks: BackgroundTasks, response:Response):
    return await send_prediction_email(email, background_tasks)

if __name__ == "__main__":
    import os
    import uvicorn
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port)