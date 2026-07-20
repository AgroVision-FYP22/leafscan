from typing import Dict, Any, List, Optional
import httpx
from fastapi import HTTPException, status, Header, Depends
from jose import jwt, JWTError
from cachetools import TTLCache
from ..config.settings import Settings, get_settings

_jwks_cache = TTLCache(maxsize=2, ttl=60 * 60)  # 1h


async def _fetch_jwks(jwks_url: str) -> Dict[str, Any]:
    if jwks_url in _jwks_cache:
        return _jwks_cache[jwks_url]
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.get(jwks_url)
        r.raise_for_status()
        data = r.json()
        _jwks_cache[jwks_url] = data
        return data


async def verify_token_remote(access_token: str, settings: Settings) -> Dict[str, Any]:
    headers = {
        "Authorization": f"Bearer {access_token}",
    }
    if settings.SUPABASE_ANON_KEY:
        headers["apikey"] = settings.SUPABASE_ANON_KEY

    url = f"{settings.SUPABASE_URL}/auth/v1/user"
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.get(url, headers=headers)
        if r.status_code != 200:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")
        return r.json()


async def verify_token_local(access_token: str, settings: Settings) -> Dict[str, Any]:
    header = jwt.get_unverified_header(access_token)
    alg = header.get("alg", "")

    try:
        if settings.SUPABASE_JWKS_URL:
            jwks = await _fetch_jwks(settings.SUPABASE_JWKS_URL)
            kid = header.get("kid")
            key = next((k for k in jwks.get("keys", []) if k.get("kid") == kid), None)
            if not key:
                raise HTTPException(status_code=401, detail="JWK not found for token kid")
            claims = jwt.decode(
                access_token,
                key,
                algorithms=[alg],
                options={"verify_aud": False}, 
            )
            return claims

        # Fallback: HS256 with project JWT secret
        if settings.SUPABASE_JWT_SECRET and alg.startswith("HS"):
            claims = jwt.decode(
                access_token,
                settings.SUPABASE_JWT_SECRET,
                algorithms=[alg],
                options={"verify_aud": False},
            )
            return claims

    except JWTError as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {e}")
    raise HTTPException(status_code=500, detail="No local verification method configured")


def normalize_user(user_obj_or_claims: Dict[str, Any]) -> Dict[str, Any]:
    uid = user_obj_or_claims.get("id") or user_obj_or_claims.get("sub")
    email = user_obj_or_claims.get("email")
    provider = None
    app_meta = user_obj_or_claims.get("app_metadata") or {}
    user_meta = user_obj_or_claims.get("user_metadata") or {}

    # Try to detect provider from app_metadata if present
    if isinstance(app_meta, dict):
        identities = app_meta.get("provider") or app_meta.get("providers")
        if isinstance(identities, list) and identities:
            provider = identities[0]
        elif isinstance(identities, str):
            provider = identities

    roles: List[str] = []
    for src in (app_meta, user_meta):
        if isinstance(src, dict):
            if "role" in src and isinstance(src["role"], str):
                roles.append(src["role"])
            if "roles" in src and isinstance(src["roles"], list):
                roles.extend([str(r) for r in src["roles"]])

    roles = list(dict.fromkeys(roles))  

    return {
        "id": uid,
        "email": email,
        "provider": provider,
        "roles": roles or ["user"],
        "app_metadata": app_meta,
        "user_metadata": user_meta,
    }


async def verify_and_resolve_user(access_token: str, settings: Settings) -> Dict[str, Any]:
    try:
        user_obj = await verify_token_remote(access_token, settings)
        return normalize_user(user_obj)
    except HTTPException:
        if settings.SUPABASE_JWKS_URL or settings.SUPABASE_JWT_SECRET:
            claims = await verify_token_local(access_token, settings)
            return normalize_user(claims)
        raise


def require_internal_key(x_internal_api_key: Optional[str] = Header(None), settings: Settings = Depends(get_settings)):
    if not settings.INTERNAL_API_KEY:
        raise HTTPException(500, "INTERNAL_API_KEY not configured")
    if x_internal_api_key != settings.INTERNAL_API_KEY:
        raise HTTPException(403, "Invalid or missing internal API key")