from beanie import Document
from pydantic import Field
from datetime import datetime, timezone
class Post(Document):
    title: str = Field(description="the title of the post", max_length=100, min_length=1)
    content: str = Field(description="the content of the post", max_length=10000, min_length=1)
    author_id: str = Field(description="the ID of the author of the post")
    image_urls: list[str] = Field(default_factory=list, description="list of image URLs associated with the post")
    plant_name: str = Field(description="the name of the plant associated with the post", max_length=50, min_length=1)
    tags: list[str] = Field(default_factory=list, description="list of tags associated with the post")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), description="the timestamp when the post was created")
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), description="the timestamp when the post was last updated")
    upvote_count: int = Field(default=0, description="the number of upvotes the post has received")
    downvote_count: int = Field(default=0, description="the number of downvotes the post has received")
    comment_count: int = Field(default=0, description="the number of comments on the post")

    class Settings:
        name = "Post"
        indexes = ["author_id"]



