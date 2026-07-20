import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from app.controllers.email import send_comment_email, send_prediction_email
from app.schema.emails import CommentEmailSchema, PredictionEmailSchema
from app.schema.data import DiseaseData
from app.utils.sendmail import send_email, create_html_content
from app.service.auth import get_user_details
from fastapi_mail import MessageSchema, MessageType
import asyncio
import importlib
from pathlib import Path


@pytest.mark.asyncio
async def test_get_auth_success(mocker):
    """Test the successful fetching of the user details"""
   
    mocker.patch("app.service.auth.AUTH_SERVICE_URL", "http://test-auth-service.com")
    
     
    mock_async_client = mocker.patch("app.service.auth.httpx.AsyncClient")
    mock_client_instance = MagicMock()
    mock_async_client.return_value.__aenter__.return_value = mock_client_instance
    
     
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "user": {
            "user_metadata": {
                "email": "test@example.com",
                "name": "John Doe"
            }
        }
    }
    mock_client_instance.post = AsyncMock(return_value=mock_response)
    
     
    email, name = await get_user_details("user123")
    
     
    assert email == "test@example.com"
    assert name == "John Doe"
    
     
    mock_client_instance.post.assert_called_once_with(
        "http://test-auth-service.com/get-user",
        json={"user_id": "user123"},
        timeout=10.0
    )


@pytest.mark.asyncio
async def test_get_auth_timeout_raises(mocker):
    """Simulate a slow auth service exceeding 10s timeout and ensure RuntimeError surfaces."""
    mock_async_client = mocker.patch("app.service.auth.httpx.AsyncClient")
    client_instance = mock_async_client.return_value.__aenter__.return_value

    async def slow_post(*args, **kwargs):
        await asyncio.sleep(0)  
        raise Exception("Timeout exceeded")

    client_instance.post = AsyncMock(side_effect=slow_post)

    from app.service.auth import get_user_details
    with pytest.raises(RuntimeError, match="Timeout exceeded"):
        await get_user_details("user123")
@pytest.mark.asyncio
async def test_get_auth_non_200_status(mocker):
    """Test get_user_details when HTTP request returns non-200 status"""
     
    mock_async_client = mocker.patch("app.service.auth.httpx.AsyncClient")
    mock_client_instance = MagicMock()
    mock_async_client.return_value.__aenter__.return_value = mock_client_instance
    
     
    mock_response = MagicMock()
    mock_response.status_code = 404
    mock_client_instance.post = AsyncMock(return_value=mock_response)
    
    with pytest.raises(RuntimeError, match="Failed to fetch user data from auth service."):
        await get_user_details("invalid_user")


@pytest.mark.asyncio
async def test_get_auth_http_exception(mocker):
    """Test get_user_details when HTTP request raises an exception"""
     
    mock_async_client = mocker.patch("app.service.auth.httpx.AsyncClient")
    mock_client_instance = MagicMock()
    mock_async_client.return_value.__aenter__.return_value = mock_client_instance
    
     
    mock_client_instance.post = AsyncMock(side_effect=Exception("Connection timeout"))
    
    with pytest.raises(RuntimeError, match="Connection timeout"):
        await get_user_details("user123")


@pytest.mark.asyncio
async def test_get_auth_missing_data(mocker):
    """Test get_user_details with missing user data in response"""
     
    mock_async_client = mocker.patch("app.service.auth.httpx.AsyncClient")
    mock_client_instance = MagicMock()
    mock_async_client.return_value.__aenter__.return_value = mock_client_instance
    
     
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "user": {}   
    }
    mock_client_instance.post = AsyncMock(return_value=mock_response)
    
    email, name = await get_user_details("user123")
    
     
    assert email == ""
    assert name == "User"


@pytest.mark.asyncio
async def test_get_auth_partial_data(mocker):
    """Test get_user_details with partial user data in response"""
     
    mock_async_client = mocker.patch("app.service.auth.httpx.AsyncClient")
    mock_client_instance = MagicMock()
    mock_async_client.return_value.__aenter__.return_value = mock_client_instance
    
    
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "user": {
            "user_metadata": {
                "email": "test@example.com"
                 
            }
        }
    }
    mock_client_instance.post = AsyncMock(return_value=mock_response)
    
    email, name = await get_user_details("user123")
    
    
    assert email == "test@example.com"
    assert name == "User"


@pytest.mark.asyncio
async def test_send_email_success(mocker):
    """Test successful email sending via send_email utility function"""
     
    mock_fastmail = mocker.patch("app.utils.sendmail.FastMail")
    mock_fm_instance = MagicMock()
    mock_fastmail.return_value = mock_fm_instance
    
     
    mock_background_tasks = MagicMock()
    message = MessageSchema(
        subject="Test Subject",
        recipients=["test@example.com"],
        body="<html>Test Content</html>",
        subtype=MessageType.html
    )
    
    result = await send_email(message, mock_background_tasks)
    
    assert result["status"] == "Email sent successfully"
    mock_fastmail.assert_called_once()
    mock_background_tasks.add_task.assert_called_once_with(mock_fm_instance.send_message, message)


@pytest.mark.asyncio
async def test_send_email_failure(mocker):
    """Test send_email when FastMail raises an exception"""
     
    mock_fastmail = mocker.patch("app.utils.sendmail.FastMail")
    mock_fastmail.side_effect = Exception("SMTP connection failed")
    
    
    mock_background_tasks = MagicMock()
    message = MessageSchema(
        subject="Test Subject",
        recipients=["test@example.com"],
        body="<html>Test Content</html>",
        subtype=MessageType.html
    )
    
    with pytest.raises(RuntimeError, match="Failed to send email: SMTP connection failed"):
        await send_email(message, mock_background_tasks)


def test_create_html_content_success(mocker):
    """Test successful HTML content creation with valid template"""
     
    mock_environment = mocker.patch("app.utils.sendmail.Environment")
    mock_env_instance = MagicMock()
    mock_environment.return_value = mock_env_instance
    
    mock_template = MagicMock()
    mock_template.render.return_value = "<html><h1>Hello John</h1></html>"
    
    mock_env_instance.list_templates.return_value = ["template1.html", "template2.html"]
    mock_env_instance.get_template.return_value = mock_template
    
    
    template_name = "template1.html"
    context = {"name": "John", "message": "Hello"}
    
    result = create_html_content(template_name, context)
    
    assert result == "<html><h1>Hello John</h1></html>"
    mock_env_instance.list_templates.assert_called_once()


def test_sendmail_config_invalid_port(monkeypatch):
    """Invalid MAIL_PORT should raise ValueError during ConnectionConfig construction on import."""
    monkeypatch.setenv("MAIL_USERNAME", "user")
    monkeypatch.setenv("MAIL_PASSWORD", "pass")
    monkeypatch.setenv("MAIL_FROM", "no-reply@example.com")
    monkeypatch.setenv("MAIL_PORT", "not-an-int")
    monkeypatch.setenv("MAIL_SERVER", "localhost")

     
    import app.utils.sendmail as sendmail
    with pytest.raises(ValueError):
        importlib.reload(sendmail)


def test_create_html_content_no_templates(mocker):
    """Test create_html_content when no templates are found"""
     
    mock_environment = mocker.patch("app.utils.sendmail.Environment")
    mock_env_instance = MagicMock()
    mock_environment.return_value = mock_env_instance
    
     
    mock_env_instance.list_templates.return_value = []
    
     
    template_name = "nonexistent.html"
    context = {"name": "John"}
    
    with pytest.raises(FileNotFoundError, match="No templates found in the 'templates' directory"):
        create_html_content(template_name, context)


def test_create_html_content_template_not_found(mocker):
    """Test create_html_content when specific template is not found"""
     
    mock_environment = mocker.patch("app.utils.sendmail.Environment")
    mock_env_instance = MagicMock()
    mock_environment.return_value = mock_env_instance
    
    mock_env_instance.list_templates.return_value = ["template1.html", "template2.html"]
    mock_env_instance.get_template.side_effect = Exception("Template not found")
    
     
    template_name = "nonexistent.html"
    context = {"name": "John"}
    
    with pytest.raises(Exception, match="Template not found"):
        create_html_content(template_name, context)


def test_create_html_content_render_error(mocker):
    """Test create_html_content when template rendering fails"""
    
    mock_environment = mocker.patch("app.utils.sendmail.Environment")
    mock_env_instance = MagicMock()
    mock_environment.return_value = mock_env_instance
    
    mock_template = MagicMock()
    mock_template.render.side_effect = Exception("Rendering failed: missing variable")
    
    mock_env_instance.list_templates.return_value = ["template1.html"]
    mock_env_instance.get_template.return_value = mock_template
    
     
    template_name = "template1.html"
    context = {"incomplete": "data"}
    
    with pytest.raises(Exception, match="Rendering failed: missing variable"):
        create_html_content(template_name, context)



@pytest.mark.asyncio
async def test_send_comment_email_success(mocker):
    """Test successful comment email sending"""
    
    mock_get_user_details = mocker.patch("app.controllers.email.get_user_details")
    mock_create_html_content = mocker.patch("app.controllers.email.create_html_content")
    mock_send_email = mocker.patch("app.controllers.email.send_email")
    
     
    mock_get_user_details.return_value = ("test@example.com", "John Doe")
    mock_create_html_content.return_value = "<html>Test Content</html>"
    mock_send_email.return_value = None
    
    mock_background_tasks = MagicMock()
    
    
    email_data = CommentEmailSchema(
        user_id="user123",
        post_title="Test Post",
        comment="This is a test comment",
        link="https://example.com/post/123"
    )
    
    result = await send_comment_email(email_data, mock_background_tasks)
    
    assert result["message"] == "Email sent successfully"
    assert result["data"] is None
    assert result["errors"] is None
    
    mock_get_user_details.assert_called_once_with("user123")
    mock_create_html_content.assert_called_once_with("comment-update.html", {
        "user_name": "John Doe",
        "post_title": "Test Post",
        "comment": "This is a test comment",
        "link": "https://example.com/post/123"
    })
    mock_send_email.assert_called_once()


@pytest.mark.asyncio
async def test_send_comment_email_user_fetch_failure(mocker):
    """Test comment email when user details fetch fails"""
    
    mock_get_user_details = mocker.patch("app.controllers.email.get_user_details")
    mock_get_user_details.side_effect = Exception("User not found")
    
    mock_background_tasks = MagicMock()
    
    
    email_data = CommentEmailSchema(
        user_id="invalid_user",
        post_title="Test Post",
        comment="This is a test comment",
        link="https://example.com/post/123"
    )
    
    result = await send_comment_email(email_data, mock_background_tasks)
    
    assert result["message"] == "failed to fetch user details"
    assert result["data"] is None
    assert "User not found" in result["errors"]


@pytest.mark.asyncio
async def test_send_comment_email_send_failure(mocker):
    """Test comment email when email sending fails"""
     
    mock_get_user_details = mocker.patch("app.controllers.email.get_user_details")
    mock_create_html_content = mocker.patch("app.controllers.email.create_html_content")
    mock_send_email = mocker.patch("app.controllers.email.send_email")
    
     
    mock_get_user_details.return_value = ("test@example.com", "John Doe")
    mock_create_html_content.return_value = "<html>Test Content</html>"
    mock_send_email.side_effect = Exception("SMTP server error")
    
    mock_background_tasks = MagicMock()
    
    
    email_data = CommentEmailSchema(
        user_id="user123",
        post_title="Test Post",
        comment="This is a test comment",
        link="https://example.com/post/123"
    )
    
    result = await send_comment_email(email_data, mock_background_tasks)
    
    assert result["message"] == "Failed to send email"
    assert result["data"] is None
    assert "SMTP server error" in result["errors"]


@pytest.mark.asyncio
async def test_send_prediction_email_success(mocker):
    """Test successful prediction email sending"""
    
    mock_get_user_details = mocker.patch("app.controllers.email.get_user_details")
    mock_create_html_content = mocker.patch("app.controllers.email.create_html_content")
    mock_send_email = mocker.patch("app.controllers.email.send_email")
    
     
    mock_get_user_details.return_value = ("test@example.com", "Jane Doe")
    mock_create_html_content.return_value = "<html>Prediction Content</html>"
    mock_send_email.return_value = None
    
    mock_background_tasks = MagicMock()
    
     
    disease_data = DiseaseData(
        causes="Fungal infection",
        care_advices="Apply fungicide and improve air circulation",
        description="A common plant disease affecting leaves",
        disease_name="Leaf Spot",
        plant_name="Tomato",
        spread_mechanisms="Wind and water splash",
        symptoms="Brown spots on leaves",
        confidence=0.85
    )
    
    email_data = PredictionEmailSchema(
        user_id="user456",
        diseaseData=disease_data,
        image_url="https://example.com/image.jpg"
    )
    
    result = await send_prediction_email(email_data, mock_background_tasks)
    
    assert result["message"] == "Email sent successfully"
    assert result["data"] is None
    assert result["errors"] is None
    
    mock_get_user_details.assert_called_once_with("user456")
    mock_create_html_content.assert_called_once_with("prediction-update.html", {
        "user_name": "Jane Doe",
        "disease": "Leaf Spot",
        "confidence": 0.85,
        "image_url": "https://example.com/image.jpg",
        "plant_name": "Tomato",
        "causes": "Fungal infection",
        "symptoms": "Brown spots on leaves",
        "spread_mechanisms": "Wind and water splash",
        "description": "A common plant disease affecting leaves",
        "care_advices": "Apply fungicide and improve air circulation"
    })
    mock_send_email.assert_called_once()


@pytest.mark.asyncio
async def test_send_prediction_email_user_fetch_failure(mocker):
    """Test prediction email when user details fetch fails"""
     
    mock_get_user_details = mocker.patch("app.controllers.email.get_user_details")
    mock_get_user_details.side_effect = Exception("User service unavailable")
    
    mock_background_tasks = MagicMock()
    
     
    disease_data = DiseaseData(
        causes="Fungal infection",
        care_advices="Apply fungicide",
        description="A plant disease",
        disease_name="Leaf Spot",
        plant_name="Tomato",
        spread_mechanisms="Wind",
        symptoms="Brown spots",
        confidence=0.85
    )
    
    email_data = PredictionEmailSchema(
        user_id="invalid_user",
        diseaseData=disease_data,
        image_url="https://example.com/image.jpg"
    )
    
    result = await send_prediction_email(email_data, mock_background_tasks)
    
    assert result["message"] == "failed to fetch user details"
    assert result["data"] is None
    assert "User service unavailable" in result["errors"]


@pytest.mark.asyncio
async def test_send_prediction_email_send_failure(mocker):
    """Test prediction email when email sending fails"""
     
    mock_get_user_details = mocker.patch("app.controllers.email.get_user_details")
    mock_create_html_content = mocker.patch("app.controllers.email.create_html_content")
    mock_send_email = mocker.patch("app.controllers.email.send_email")
    
     
    mock_get_user_details.return_value = ("test@example.com", "Jane Doe")
    mock_create_html_content.return_value = "<html>Prediction Content</html>"
    mock_send_email.side_effect = Exception("Email service timeout")
    
    mock_background_tasks = MagicMock()
    
     
    disease_data = DiseaseData(
        causes="Fungal infection",
        care_advices="Apply fungicide",
        description="A plant disease",
        disease_name="Leaf Spot", 
        plant_name="Tomato",
        spread_mechanisms="Wind",
        symptoms="Brown spots",
        confidence=0.85
    )
    
    email_data = PredictionEmailSchema(
        user_id="user456",
        diseaseData=disease_data,
        image_url="https://example.com/image.jpg"
    )
    
    result = await send_prediction_email(email_data, mock_background_tasks)
    
    assert result["message"] == "Failed to send email"
    assert result["data"] is None
    assert "Email service timeout" in result["errors"]