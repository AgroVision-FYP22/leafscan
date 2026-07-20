import pytest
from unittest.mock import patch, AsyncMock
from fastapi import HTTPException
import httpx
import respx
import time
from jose import jwt as jose_jwt
from jwt import encode as pyjwt_encode
from jwt.algorithms import RSAAlgorithm
import json

from app.utils.Auth import (
    normalize_user,
    verify_token_remote,
    verify_token_local,
    verify_and_resolve_user,
    require_internal_key,
)
from app.config.settings import Settings


@pytest.fixture
def mock_settings():
    """A fixture to provide a consistent Settings object for tests."""
    return Settings(
        SUPABASE_URL="https://pxscukkdtytvjvfookbm.supabase.co",
        SUPABASE_ANON_KEY=(
            "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6"
            "InB4c2N1a2tkdHl0dmp2Zm9va2JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyMjkwOTcs"
            "ImV4cCI6MjA2ODgwNTA5N30.D3rF--iKBcAUT0_jiMSXd6Be6XPPE4L5GT1iVnxShtU"
        ),
        SUPABASE_JWT_SECRET=(
            "Gr10kfSZmCECzRY654rWWebuIrDpRlyJ/0MowIPlvbDLoOjLTyumoJoI9wPAnHSfn2Rukd0+"
            "gHuGt+TjoEIwuQ=="
        ),
        SUPABASE_JWKS_URL=(
            "https://pxscukkdtytvjvfookbm.supabase.co/auth/v1/.well-known/jwks.json"
        ),
        INTERNAL_API_KEY=(
            "d02adb458a6abc8d1f1df3e63c7d8fbeb1294bc3f03b516c61ea675c6578d560"
        ),
    )


def test_normalize_user_from_supabase_object():
    """Tests normalization from a full Supabase user object."""
    supabase_user = {
        "id": "user-123",
        "email": "test@example.com",
        "app_metadata": {"provider": "google", "roles": ["editor"]},
        "user_metadata": {"full_name": "Test User"},
    }
    result = normalize_user(supabase_user)
    assert result["id"] == "user-123"
    assert result["email"] == "test@example.com"
    assert result["provider"] == "google"
    assert "editor" in result["roles"]


def test_normalize_user_from_jwt_claims():
    """Tests normalization from JWT claims (uses 'sub' for id)."""
    jwt_claims = {
        "sub": "user-456",
        "email": "jwt@example.com",
        "app_metadata": {"provider": "github"},
        "user_metadata": {"role": "admin"},
    }
    result = normalize_user(jwt_claims)
    assert result["id"] == "user-456"
    assert result["email"] == "jwt@example.com"
    assert result["provider"] == "github"
    assert "admin" in result["roles"]


def test_normalize_user_default_role():
    """Tests that a default role of 'user' is applied if none exists."""
    user_data = {"id": "user-789", "email": "basic@example.com"}
    result = normalize_user(user_data)
    assert result["roles"] == ["user"]


@pytest.mark.asyncio
@respx.mock
async def test_verify_token_remote_success(mock_settings):
    """Tests remote token verification succeeds with a 200 response."""
    url = f"{mock_settings.SUPABASE_URL}/auth/v1/user"
    respx.get(url).mock(return_value=httpx.Response(200, json={"id": "user-123"}))

    result = await verify_token_remote("valid-token", mock_settings)
    assert result["id"] == "user-123"


@pytest.mark.asyncio
@respx.mock
async def test_verify_token_remote_failure(mock_settings):
    """Tests remote token verification fails with a non-200 response."""
    url = f"{mock_settings.SUPABASE_URL}/auth/v1/user"
    respx.get(url).mock(return_value=httpx.Response(401, json={"error": "invalid"}))

    with pytest.raises(HTTPException) as excinfo:
        await verify_token_remote("invalid-token", mock_settings)
    assert excinfo.value.status_code == 401


@pytest.mark.asyncio
@patch("app.utils.Auth.verify_token_remote", new_callable=AsyncMock)
@patch("app.utils.Auth.verify_token_local", new_callable=AsyncMock)
async def test_verify_and_resolve_user_remote_succeeds(mock_local, mock_remote, mock_settings):
    """Tests that if remote verification succeeds, local is not called."""
    mock_remote.return_value = {"id": "user-123", "email": "remote@example.com"}

    user = await verify_and_resolve_user("any-token", mock_settings)

    mock_remote.assert_called_once()
    mock_local.assert_not_called()
    assert user["id"] == "user-123"
    assert user["email"] == "remote@example.com"


@pytest.mark.asyncio
@patch("app.utils.Auth.verify_token_remote", new_callable=AsyncMock)
@patch("app.utils.Auth.verify_token_local", new_callable=AsyncMock)
async def test_verify_and_resolve_user_fallback_to_local(mock_local, mock_remote, mock_settings):
    """Tests that if remote fails, it successfully falls back to local."""
    mock_remote.side_effect = HTTPException(status_code=401)
    mock_local.return_value = {"sub": "user-456", "email": "local@example.com"}

    user = await verify_and_resolve_user("any-token", mock_settings)

    mock_remote.assert_called_once()
    mock_local.assert_called_once()
    assert user["id"] == "user-456"
    assert user["email"] == "local@example.com"


def test_require_internal_key_success(mock_settings):
    """Tests that the dependency passes with the correct key."""

    require_internal_key(mock_settings.INTERNAL_API_KEY, mock_settings)


def test_require_internal_key_missing(mock_settings):
    """Tests that a 403 error is raised for a missing key."""
    with pytest.raises(HTTPException) as excinfo:
        require_internal_key(None, mock_settings)
    assert excinfo.value.status_code == 403


def test_require_internal_key_invalid(mock_settings):
    """Tests that a 403 error is raised for an invalid key."""
    with pytest.raises(HTTPException) as excinfo:
        require_internal_key("wrong_key", mock_settings)
    assert excinfo.value.status_code == 403