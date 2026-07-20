import pytest
from fastapi import HTTPException
from app.services.utils import validate_file_type, crop_and_resize_image
from app.core.config import ALLOWED
from PIL import Image
import io

def test_validate_file_type_valid():
    for content_type in ALLOWED:
        validate_file_type(content_type)

def test_validate_file_type_invalid():
    with pytest.raises(HTTPException):
        validate_file_type("application/pdf")

def test_crop_and_resize_image():
    img = Image.new("RGB", (500, 500), color="green")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    contents = buf.getvalue()

    result_bytes = crop_and_resize_image(contents)
    result_img = Image.open(io.BytesIO(result_bytes))
    assert result_img.size == (256, 256)
