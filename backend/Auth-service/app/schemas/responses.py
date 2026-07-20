from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class UserResponse(BaseModel):
    id: str
    email: Optional[str]
    roles: List[str]
    provider: Optional[str]

class HealthResponse(BaseModel):
    ok: bool

class VerifyResponse(BaseModel):
    ok: bool
    user: Dict[str, Any]

class MeResponse(BaseModel):
    ok: bool
    user: UserResponse

class IntrospectResponse(BaseModel):
    ok: bool
    user: Dict[str, Any]

class GetUserResponse(BaseModel):
    user: Dict[str, Any]