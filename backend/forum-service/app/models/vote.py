from typing import Literal
from beanie import Document
from pydantic import Field
from datetime import datetime, timezone

class Vote(Document):
    user_id: str
    target_type: Literal["post", "comment"]
    target_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    vote_type: int  # 0 or 1

    class Settings:
        name = "Vote"
        indexes = ["target_type", "user_id", "target_id"]


