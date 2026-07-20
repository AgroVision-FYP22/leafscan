 
import cloudinary
import cloudinary.uploader
from fastapi import UploadFile
from app.logger import logging
from dotenv import load_dotenv
import os
from app.utils.url import extract_id_from_url
from app.schemas.upload import ImageJson

 
load_dotenv()

 
cloudinary_cloud_name = os.getenv("CLOUDINARY_CLOUD_NAME")
cloudinary_api_key = os.getenv("CLOUDINARY_API_KEY")    
cloudinary_api_secret = os.getenv("CLOUDINARY_API_SECRET")
 
if not all([cloudinary_cloud_name, cloudinary_api_key, cloudinary_api_secret]):
    logging.error("Cloudinary configuration is missing. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your environment variables.")
    raise ValueError("Cloudinary configuration is incomplete.")



       
cloudinary.config( 
    cloud_name = cloudinary_cloud_name, 
    api_key = cloudinary_api_key, 
    api_secret = cloudinary_api_secret,
    secure=True   
)



async def upload_image(image: UploadFile):
    """
    Upload an image file to Cloudinary storage.
    
    Args:
        image (UploadFile): The image file to upload from FastAPI request
        
    Returns:
        str: The secure URL of the uploaded image
        
    Raises:
        ValueError: If no file is provided
        Exception: If upload fails
    """
     
    if not image:
        logging.error("No file provided for upload.")
        raise ValueError("No file provided for upload.")
    try:
         
        contents = await image.read()
        
         
        response = cloudinary.uploader.upload(
            contents,   
            folder="forum_images",  
            resource_type="image"   
        )
        
 
        return response.get("secure_url")
    except Exception as e:
        logging.error(f"Failed to upload image: {e}")
        raise Exception(f"Failed to upload image: {e}")
    
async def upload_image_json(image_json:ImageJson):
    if not image_json:
        logging.error("No image data provided for upload.")
        raise ValueError("No image data provided for upload.")
    try:
        data_uri = f"data:{image_json.type};base64,{image_json.content}"
        
        response = cloudinary.uploader.upload(
            file = data_uri,   
            folder="forum_images",   
            resource_type="image"   
        )
        
     
        return response.get("secure_url")
    except Exception as e:
        logging.error(f"Failed to upload image: {e}")
        raise Exception(f"Failed to upload image: {e}")

async def delete_image(url:str):
    """
    Delete an image from Cloudinary storage using its URL.
    
    Args:
        url (str): The Cloudinary URL of the image to delete
        
    Returns:
        bool: True if deletion was successful
        
    Raises:
        ValueError: If no URL is provided
        Exception: If deletion fails
    """
     
    if not url:
        logging.error("No URL provided for deletion.")
        raise ValueError("No URL provided for deletion.")
    try:
 
        public_id = extract_id_from_url(url)
        
        
        cloudinary.uploader.destroy(public_id=public_id)
        
        logging.info(f"Image with public ID {public_id} deleted successfully.")
        return True
    except Exception as e:
        logging.error(f"Failed to delete image: {e}")
        raise Exception(f"Failed to delete image: {e}")
