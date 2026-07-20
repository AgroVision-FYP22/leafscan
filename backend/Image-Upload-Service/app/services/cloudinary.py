import cloudinary
import cloudinary.uploader
from app.core.config import CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET

 
cloudinary.config(
    cloud_name=CLOUDINARY_CLOUD_NAME,
    api_key=CLOUDINARY_API_KEY,
    api_secret=CLOUDINARY_API_SECRET,
    secure=True
)

async def upload_to_cloudinary(image_bytes: bytes) -> dict:
    result = cloudinary.uploader.upload(
        image_bytes,
        folder="leafscan/predictions",
        resource_type="image"
    )
    return result
