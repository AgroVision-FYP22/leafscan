import pytest
from unittest.mock import AsyncMock, patch
from app.services.prediction import call_prediction

@pytest.mark.asyncio
async def test_call_prediction_success():
    fake_response = {"prediction": "healthy", "confidence": 0.9}

    async def mock_post(*args, **kwargs):
        class MockResp:
            def raise_for_status(self): pass
            def json(self): return fake_response
        return MockResp()

    with patch("httpx.AsyncClient.post", new=mock_post):
        result = await call_prediction(b"image_bytes", "token123", 10.0, 20.0, True)
        assert result["prediction"] == "healthy"
