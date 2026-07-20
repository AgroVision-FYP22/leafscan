import pytest
from unittest.mock import AsyncMock, patch
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

@pytest.mark.asyncio
async def test_upload_route():
    with open(r"D:\KAVEESHA\S5 Project\Image-Upload-Service\resources\test_img1.png", "rb") as fake_file:
        with patch("app.routes.upload.call_prediction", new=AsyncMock(return_value={
                "prediction": "healthy",
                "confidence": 0.9,
                "disease_data": {
                    "plant_name": "Tomato",
                    "disease_name": "Blight",
                    "care_advices": ["Water carefully"]
                }
            })), \
             patch("app.routes.upload.fetch_weather_if_needed", new=AsyncMock(return_value={"temp": 30})), \
             patch("app.routes.upload.get_tailored_care_advices", new=AsyncMock(return_value={
                 "tailored_care_advices": [{"advice": "Water carefully", "relevance_reason": "Rain expected"}]
             })), \
             patch("app.routes.upload.upload_to_cloudinary", new=AsyncMock(return_value={"secure_url": "http://cloudinary.com/image.png"})), \
             patch("app.routes.upload.send_email", new=AsyncMock()):
            response = client.post(
                "/api/v1/upload",
                files={"file": ("test.png", fake_file, "image/png")},
                data={"lat": 10.0, "lon": 20.0},
                headers={"Authorization": "Bearer token"}
            )

    assert response.status_code == 200
    data = response.json()
    assert data["confidence"] == 0.9
    assert data["disease_data"]["plant_name"] == "Tomato"
