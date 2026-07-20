from pydantic import BaseModel
from typing import Optional

class CommentCreateSchema(BaseModel):
    content: str
    author_id: str
    post_id: Optional[str] = ""
    #reply_to: Optional[str] = ""

class CommentUpdateSchema(BaseModel):
    content: str