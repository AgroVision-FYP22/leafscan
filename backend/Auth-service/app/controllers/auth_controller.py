from typing import Optional, Dict, Any
from fastapi import HTTPException
from ..config.settings import Settings
from ..config.database import supabase
from ..utils.Auth import verify_and_resolve_user
from ..schemas.requests import UserRequest
from ..schemas.responses import (
    HealthResponse, VerifyResponse, MeResponse, 
    IntrospectResponse, GetUserResponse
)


class AuthController:
    @staticmethod
    async def health() -> HealthResponse:
        return HealthResponse(ok=True)

    @staticmethod
    async def verify(
        authorization: Optional[str], 
        settings: Settings
    ) -> VerifyResponse:
        if not authorization or not authorization.lower().startswith("bearer "):
            raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
        
        token = authorization.split(" ", 1)[1].strip()
        user = await verify_and_resolve_user(token, settings)
        
        if not user.get("id"):
            raise HTTPException(status_code=401, detail="Invalid user")
        
        return VerifyResponse(ok=True, user=user)

    @staticmethod
    async def me(
        authorization: Optional[str], 
        settings: Settings
    ) -> MeResponse:
        if not authorization or not authorization.lower().startswith("bearer "):
            raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
        
        token = authorization.split(" ", 1)[1].strip()
        user = await verify_and_resolve_user(token, settings)
        
        return MeResponse(
            ok=True,
            user={
                "id": user["id"],
                "email": user["email"],
                "roles": user["roles"],
                "provider": user["provider"],
            }
        )

    @staticmethod
    async def introspect(
        body: Dict[str, Any], 
        settings: Settings
    ) -> IntrospectResponse:
        token = body.get("token")
        if not token:
            raise HTTPException(400, "token is required")
        
        user = await verify_and_resolve_user(token, settings)
        return IntrospectResponse(ok=True, user=user)

    @staticmethod
    async def get_user_details(request: UserRequest) -> GetUserResponse:
        try:
            user = supabase.auth.admin.get_user_by_id(request.user_id)
            return GetUserResponse(user=user.user.dict())
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))