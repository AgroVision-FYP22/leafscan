import io
from PIL import Image
from fastapi import HTTPException
from app.core.config import ALLOWED

def validate_file_type(content_type: str):
    if content_type not in ALLOWED:
        raise HTTPException(status_code=400, detail="File type not allowed")

def crop_and_resize_image(contents: bytes) -> bytes:
    img = Image.open(io.BytesIO(contents)).convert("RGB")
    img = img.resize((256, 256), Image.LANCZOS)  
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()
