from typing import Optional
from pydantic import BaseModel
from app.schema.data import DiseaseData


class CommentEmailSchema(BaseModel):
    user_id:str
    post_title: str
    comment: str
    link: str

class PredictionEmailSchema(BaseModel):
    user_id: str
    diseaseData: DiseaseData
    image_url: str
