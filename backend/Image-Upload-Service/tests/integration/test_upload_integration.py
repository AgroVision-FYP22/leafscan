import pytest
from fastapi.testclient import TestClient
from app.main import app
from unittest.mock import patch, AsyncMock
from io import BytesIO
from PIL import Image

client = TestClient(app)

 
image_file = BytesIO()
image = Image.new("RGB", (100, 100), color="red")
image.save(image_file, format="PNG")
image_file.seek(0)   

@pytest.fixture
def valid_image_file():
    return image_file

def test_upload_full_integration(valid_image_file):
    """
    Full integration test for /api/v1/upload endpoint
    Mocks external services: prediction, weather, LLM, Cloudinary, email, history
    """
     
    mock_prediction = AsyncMock(return_value={
        "prediction": "healthy",
        "confidence": 0.9,
        "disease_data": {
            "plant_name": "Tomato",
            "disease_name": "Blight",
            "care_advices": ["Water carefully"]
        }
    })

    
    mock_weather = AsyncMock(return_value={"temp": 30, "humidity": 60})

    
    mock_llm = AsyncMock(return_value={
        "plant": "Tomato",
        "disease": "Blight",
        "tailored_care_advices": [
            {"advice": "Water carefully", "relevance_reason": "Rain expected"}
        ]
    })

     
    mock_cloud = AsyncMock(return_value={"secure_url": "http://cloudinary.com/image.png"})

     
    mock_email = AsyncMock()

    with patch("app.routes.upload.call_prediction", mock_prediction), \
         patch("app.routes.upload.fetch_weather_if_needed", mock_weather), \
         patch("app.routes.upload.get_tailored_care_advices", mock_llm), \
         patch("app.routes.upload.upload_to_cloudinary", mock_cloud), \
         patch("app.routes.upload.send_email", mock_email):

        files = {"file": ("leaf.png", valid_image_file, "image/png")}
        data = {"lat": 10.0, "lon": 20.0, "consent_location": True}
        headers = {"Authorization": "Bearer testtoken"}

         
        print("Request files:", files)
        print("Request data:", data)

        response = client.post(
            "/api/v1/upload",
            files=files,
            data=data,
            headers=headers
        )

         
        print("Response content:", response.content)

         
        assert response.status_code == 200
        data = response.json()
        assert data["prediction"] == "healthy"
        assert data["cloudinary_url"] == "http://cloudinary.com/image.png"
        assert "weather" in data
        assert "disease_data" in data
        assert data["disease_data"]["care_advices"][0]["advice"] == "Water carefully"
