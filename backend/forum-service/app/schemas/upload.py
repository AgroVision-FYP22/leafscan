from pydantic import BaseModel
from typing import List

class DeleteUploadRequest(BaseModel):
   image_urls: List[str]
    

class ImageJson(BaseModel):
    name: str
    type: str
    content: str  # base64 string

class UploadImagesRequest(BaseModel):
    images: List[ImageJson]