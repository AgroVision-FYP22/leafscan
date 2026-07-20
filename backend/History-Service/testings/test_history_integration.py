import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pytest
from httpx import AsyncClient, ASGITransport
from main import app
from datetime import datetime, timezone

@pytest.fixture
def sample_history_data():
    return {
        "user_id": "test_user_123",
        "image_url": "http://example.com/leaf.jpg",
        "prediction": "diseased",
        "confidence": 0.92,
        "disease": "Powdery Mildew",
        "description": "White powdery spots on leaves",
        "plant": "Rose",
        "treatment": "Apply fungicide spray"
    }

@pytest.mark.asyncio
async def test_create_history_record(sample_history_data):
    """Test POST /history/ endpoint creates a new record"""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/history/", json=sample_history_data)
        assert response.status_code == 200
        data = response.json()
        assert data["user_id"] == sample_history_data["user_id"]
        assert data["prediction"] == sample_history_data["prediction"]
        assert "_id" in data
        assert "created_at" in data

@pytest.mark.asyncio
async def test_get_user_history(sample_history_data):
    """Test GET /history/{user_id} endpoint retrieves user records"""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
         
        post_response = await client.post("/history/", json=sample_history_data)
        assert post_response.status_code == 200
        
       
        user_id = sample_history_data["user_id"]
        get_response = await client.get(f"/history/{user_id}")
        assert get_response.status_code == 200
        records = get_response.json()
        assert isinstance(records, list)
        assert len(records) > 0
        assert any(r["user_id"] == user_id for r in records)

@pytest.mark.asyncio
async def test_get_user_history_empty():
    """Test GET /history/{user_id} returns empty list for non-existent user"""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/history/nonexistent_user_xyz")
        assert response.status_code == 200
        records = response.json()
        assert isinstance(records, list)
        assert len(records) == 0

@pytest.mark.asyncio
async def test_create_multiple_records(sample_history_data):
    """Test creating multiple records and retrieving them"""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        user_id = "bulk_test_user"
        
        
        for i in range(3):
            data = sample_history_data.copy()
            data["user_id"] = user_id
            data["prediction"] = f"prediction_{i}"
            response = await client.post("/history/", json=data)
            assert response.status_code == 200
        
        
        get_response = await client.get(f"/history/{user_id}")
        assert get_response.status_code == 200
        records = get_response.json()
        assert len(records) >= 3

@pytest.mark.asyncio
async def test_create_with_all_fields(sample_history_data):
    """Test creating a record with all optional fields"""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/history/", json=sample_history_data)
        assert response.status_code == 200
        data = response.json()
        
   
        assert data["disease"] == sample_history_data["disease"]
        assert data["description"] == sample_history_data["description"]
        assert data["plant"] == sample_history_data["plant"]
        assert data["treatment"] == sample_history_data["treatment"]

@pytest.mark.asyncio
async def test_create_with_minimal_fields():
    """Test creating a record with only required fields"""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        minimal_data = {
            "user_id": "minimal_user",
            "image_url": "http://example.com/image.jpg",
            "prediction": "healthy",
            "confidence": 0.85
        }
        response = await client.post("/history/", json=minimal_data)
        assert response.status_code == 200
        data = response.json()
        assert data["user_id"] == minimal_data["user_id"]
       
        assert data["disease"] is None
        assert data["description"] is None