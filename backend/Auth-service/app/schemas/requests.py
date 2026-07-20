from pydantic import BaseModel
from typing import Dict, Any

class UserRequest(BaseModel):
    user_id: str

class IntrospectRequest(BaseModel):
    token: str