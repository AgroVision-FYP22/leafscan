from fastapi import APIRouter, Depends, Header
from typing import Optional, Dict, Any
from ..controllers.auth_controller import AuthController
from ..schemas.requests import UserRequest
from ..schemas.responses import (
    HealthResponse, VerifyResponse, MeResponse,
    IntrospectResponse, GetUserResponse
)
from ..config.settings import Settings, get_settings
from ..utils.Auth import require_internal_key

from datetime import datetime, timedelta
import jwt

router = APIRouter()


@router.get("/healthz", response_model=HealthResponse)
async def healthz():
    return await AuthController.health()


@router.get("/verify", response_model=VerifyResponse)
async def verify_route(
    authorization: Optional[str] = Header(None, alias="Authorization"),
    settings: Settings = Depends(get_settings)
):
    return await AuthController.verify(authorization, settings)


@router.get("/me", response_model=MeResponse)
async def me_route(
    authorization: Optional[str] = Header(None, alias="Authorization"),
    settings: Settings = Depends(get_settings)
):
    return await AuthController.me(authorization, settings)


@router.post("/introspect", response_model=IntrospectResponse, dependencies=[Depends(require_internal_key)])
async def introspect_route(
    body: Dict[str, Any],
    settings: Settings = Depends(get_settings)
):
    return await AuthController.introspect(body, settings)


@router.post("/get-user", response_model=GetUserResponse)
async def get_user_details(request: UserRequest):
    return await AuthController.get_user_details(request)

 
@router.post("/test-token")
async def generate_test_token():
    secret_key = "9f2b4c8e5a7d3f1a2b4c6d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a"  
    payload = {
        "id": "test_user_id",
        "email": "test@example.com",
        "roles": ["user"],
        "exp": datetime.utcnow() + timedelta(hours=1)  
    }
    token = jwt.encode(payload, secret_key, algorithm="HS256")
    return {"access_token": token}