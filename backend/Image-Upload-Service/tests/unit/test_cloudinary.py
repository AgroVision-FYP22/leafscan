import pytest
from unittest.mock import patch
from app.services.cloudinary import upload_to_cloudinary

@pytest.mark.asyncio
async def test_upload_to_cloudinary():
    fake_result = {"secure_url": "http://cloudinary.com/image.png"}

    with patch("cloudinary.uploader.upload", return_value=fake_result):
        result = await upload_to_cloudinary(b"fake_bytes")
        assert result["secure_url"] == "http://cloudinary.com/image.png"
