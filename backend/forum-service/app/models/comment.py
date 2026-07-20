from beanie import Document
from pydantic import Field
from datetime import datetime, timezone

class Comment(Document):
    content: str = Field(description="the content of the comment", max_length=1000, min_length=1)
    author_id: str = Field(description="the ID of the author of the comment")
    post_id: str = Field(default=None, description="the ID of the post this comment belongs to")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), description="the timestamp when the post was created")
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), description="the timestamp when the post was last updated")
    upvote_count: int = Field(default=0, description="the number of upvotes the post has received")
    downvote_count: int = Field(default=0, description="the number of downvotes the post has received")



    class Settings:
        name = "Comment"
        indexes = ["author_id", "post_id"]




