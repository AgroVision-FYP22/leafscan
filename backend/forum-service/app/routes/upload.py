from typing import List, Optional
from fastapi import APIRouter, File, Response, UploadFile, status
from app.config.cloudinary import delete_image, upload_image, upload_image_json
from app.logger import logging
from app.schemas.upload import DeleteUploadRequest,UploadImagesRequest
router = APIRouter()

@router.post("/")

async def upload(response: Response,image: Optional[UploadFile] = File(None), images: Optional[List[UploadFile]] = File(None)):
    if image:
        try:
            url = await upload_image(image)
            response.status_code = status.HTTP_200_OK
            logging.info(f"Image uploaded successfully: {url}")
            return {"message": "Image uploaded successfully", "data": url, "errors": None}
        except Exception as e:
            response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
            logging.error(f"Error uploading image: {e}")
            return {"message": "Error uploading image", "data": None, "error": str(e)}

    if images:
        image_urls = []
        for img in images:
            try:
                url = await upload_image(img)
                image_urls.append(url)
            except Exception as e:
                response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
                logging.error(f"Error uploading image: {e}")
                return {"message": "Error uploading image", "data": None, "error": str(e)}
        response.status_code = status.HTTP_200_OK
        logging.info(f"Uploaded {len(image_urls)} images successfully.")
        return {"message": "Images uploaded successfully", "data": image_urls, "errors": None}

    response.status_code = status.HTTP_400_BAD_REQUEST
    return {"message": "No image(s) provided", "data": None, "errors": "Missing files"}


@router.post("/json")
async def upload_json(response: Response,body:UploadImagesRequest):
    if not body.images or len(body.images) == 0:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "No images provided", "data": None, "errors": "Images cannot be empty"}

    image_urls = []
    try:
        for img in body.images:
            url = await upload_image_json(img)
            image_urls.append(url)
        
        response.status_code = status.HTTP_200_OK
        logging.info(f"Uploaded {len(image_urls)} images successfully.")
        return {"message": "Images uploaded successfully", "data": image_urls, "errors": None}
    except Exception as e:
        logging.error(f"Error uploading images: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to upload images", "data": None, "errors": str(e)}
    

@router.delete("/")
async def delete_upload(request: DeleteUploadRequest, response: Response):
    if not request.image_urls or len(request.image_urls) == 0:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "No image URLs provided", "data": None, "errors": "Image URLs cannot be empty"}

    try:
        for url in request.image_urls:
            # Assuming delete_image is a function that deletes the image from cloud storage
            await delete_image(url)
        
        response.status_code = status.HTTP_200_OK
        logging.info(f"Deleted {len(request.image_urls)} images successfully.")
        return {"message": "Images deleted successfully", "data": None, "errors": None}
    except Exception as e:
        logging.error(f"Error deleting images: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to delete images", "data": None, "errors": str(e)}