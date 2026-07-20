from pydantic import BaseModel
from typing import List, Optional

class PostCreateSchema(BaseModel):
    title: str
    content: str
    author_id: str
    image_urls: Optional[List[str]] = []
    plant_name: str
    tags: Optional[List[str]] = []

class PostUpdateSchema(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    image_urls: Optional[List[str]] = None
    plant_name: Optional[str] = None
    tags: Optional[List[str]] = None
