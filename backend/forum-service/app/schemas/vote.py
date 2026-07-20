from pydantic import BaseModel
from typing import List, Literal, Optional

class VoteCreateSchema(BaseModel):
    user_id: str
    target_type: Literal["post", "comment"]
    target_id: str
    vote_type: int  # 0 or 1(up)
