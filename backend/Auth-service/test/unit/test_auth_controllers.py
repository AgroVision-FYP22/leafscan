import pytest
from unittest.mock import patch, AsyncMock, MagicMock
from fastapi import HTTPException
from app.controllers.auth_controller import AuthController
from app.schemas.requests import UserRequest
from app.schemas.responses import (
    HealthResponse, VerifyResponse, MeResponse, 
    IntrospectResponse, GetUserResponse
)

@pytest.mark.asyncio
async def test_health():
    """Tests the health check returns ok."""
    response = await AuthController.health()
    assert isinstance(response, HealthResponse)
    assert response.ok is True

@pytest.mark.asyncio
@patch('app.controllers.auth_controller.verify_and_resolve_user', new_callable=AsyncMock)
async def test_verify_success(mock_verify_user):
    """Tests successful user verification."""
    mock_user = {"id": "user-123", "email": "test@example.com"}
    mock_verify_user.return_value = mock_user
    mock_settings = MagicMock()
    
    response = await AuthController.verify("Bearer valid-token", mock_settings)
    
    assert isinstance(response, VerifyResponse)
    assert response.ok is True
    assert response.user == mock_user

@pytest.mark.asyncio
async def test_verify_missing_header():
    """Tests that a 401 HTTPException is raised for a missing header."""
    mock_settings = MagicMock()
    with pytest.raises(HTTPException) as excinfo:
        await AuthController.verify(None, mock_settings)
    
    assert excinfo.value.status_code == 401
    assert "Missing or invalid" in excinfo.value.detail

@pytest.mark.asyncio
@patch('app.controllers.auth_controller.verify_and_resolve_user', new_callable=AsyncMock)
async def test_verify_invalid_user(mock_verify_user):
    """Tests that a 401 HTTPException is raised for a user with no ID."""
    mock_verify_user.return_value = {"email": "test@example.com"}
    mock_settings = MagicMock()

    with pytest.raises(HTTPException) as excinfo:
        await AuthController.verify("Bearer invalid-token", mock_settings)
        
    assert excinfo.value.status_code == 401
    assert "Invalid user" in excinfo.value.detail

@pytest.mark.asyncio
@patch('app.controllers.auth_controller.verify_and_resolve_user', new_callable=AsyncMock)
async def test_me_success(mock_verify_user):
    """Tests successful retrieval of user's own data."""
    mock_user = {
        "id": "user-123",
        "email": "test@example.com",
        "roles": ["user"],
        "provider": "email"
    }
    mock_verify_user.return_value = mock_user
    mock_settings = MagicMock()
    
    response = await AuthController.me("Bearer valid-token", mock_settings)
    
    assert isinstance(response, MeResponse)
    assert response.ok is True
    assert response.user.model_dump() == mock_user

@pytest.mark.asyncio
@patch('app.controllers.auth_controller.verify_and_resolve_user', new_callable=AsyncMock)
async def test_introspect_success(mock_verify_user):
    """Tests successful token introspection."""
    mock_user = {"id": "user-123", "active": True}
    mock_verify_user.return_value = mock_user
    mock_settings = MagicMock()
    
    response = await AuthController.introspect({"token": "any-token"}, mock_settings)
    
    assert isinstance(response, IntrospectResponse)
    assert response.ok is True
    assert response.user == mock_user

@pytest.mark.asyncio
async def test_introspect_missing_token():
    """Tests that a 400 HTTPException is raised if token is missing from body."""
    mock_settings = MagicMock()
    with pytest.raises(HTTPException) as excinfo:
        await AuthController.introspect({}, mock_settings)
    
    assert excinfo.value.status_code == 400
    assert "token is required" in excinfo.value.detail

@pytest.mark.asyncio
@patch('app.controllers.auth_controller.supabase')
async def test_get_user_details_success(mock_supabase):
    """Tests successful retrieval of user details by ID."""
    
    mock_user_dict = {"id": "user-123", "email": "test@example.com"}
    mock_supabase_response = MagicMock()
    mock_supabase_response.user.dict.return_value = mock_user_dict
    mock_supabase.auth.admin.get_user_by_id.return_value = mock_supabase_response
    
    request = UserRequest(user_id="user-123")
    response = await AuthController.get_user_details(request)
    
    assert isinstance(response, GetUserResponse)
    assert response.user == mock_user_dict
    mock_supabase.auth.admin.get_user_by_id.assert_called_with("user-123")

@pytest.mark.asyncio
@patch('app.controllers.auth_controller.supabase')
async def test_get_user_details_exception(mock_supabase):
    """Tests that an exception from supabase is caught and re-raised as HTTPException."""
    mock_supabase.auth.admin.get_user_by_id.side_effect = Exception("Supabase error")
    
    request = UserRequest(user_id="user-404")
    with pytest.raises(HTTPException) as excinfo:
        await AuthController.get_user_details(request)
        
    assert excinfo.value.status_code == 400
    assert "Supabase error" in excinfo.value.detail