from fastapi import APIRouter, UploadFile, File, Header, Form, HTTPException
from fastapi.responses import JSONResponse
from app.services.utils import validate_file_type, crop_and_resize_image
from app.services.prediction import call_prediction
from app.services.weather import fetch_weather_if_needed
from app.services.cloudinary import upload_to_cloudinary
from app.services.llm_call import get_tailored_care_advices
from app.utils.email import create_email_data, send_email
from app.services.auth import decode_jwt
from app.core.config import HISTORY_URL
import httpx
import json


router = APIRouter()

@router.post("/upload")
async def upload(
    file: UploadFile = File(...),
    authorization: str | None = Header(None),
    lat: float | None = Form(None),
    lon: float | None = Form(None),
    user_id: str | None = Form(None)
):
    validate_file_type(file.content_type)
    contents = await file.read()
    cropped_bytes = crop_and_resize_image(contents)

    try:
        result = await call_prediction(cropped_bytes, authorization, lat, lon)
    except Exception as e:
        return JSONResponse({"error": "prediction failed", "detail": str(e)}, status_code=500)

    weather = await fetch_weather_if_needed(lat, lon)
    if weather:
        result["weather"] = weather

    if weather:
        disease_data = result.get("disease_data", {})
        plant_name = disease_data.get("plant_name")
        disease_name = disease_data.get("disease_name")
        care_advices = disease_data.get("care_advices")
        weather_forecast = weather

        tailored_advices = await get_tailored_care_advices(
            plant_name, disease_name, care_advices, weather_forecast
        )
        if tailored_advices:
            disease_data["care_advices"] = tailored_advices.get("tailored_care_advices", [])
            result["disease_data"] = disease_data
        else:
            pass
    else:
        result["disease_data"] = result.get("disease_data", {})

    if authorization and result.get("confidence", 0) > 0.5:
        try:
            cloud_res = await upload_to_cloudinary(cropped_bytes)
            result["cloudinary_url"] = cloud_res.get("secure_url")
        except Exception as e:
            result["cloudinary_error"] = str(e)
    else:
        result["cloudinary_url"] = ""

    email_data = create_email_data(result, user_id)
    try:
        await send_email(email_data)
    except Exception as e:
        pass

   

    user_id = "anonymous"
    if authorization:
        payload = decode_jwt(authorization)
        user_id = payload.get("sub")

    try:
        history_payload = {
            "user_id": user_id,
            "image_url": result.get("cloudinary_url", "") or "",
            "prediction": json.dumps(result.get("prediction", {})),
            "confidence": float(result.get("confidence", 0.0)),
            "disease": result.get("disease_data", {}).get("disease_name") if result.get("disease_data") else None,
            "description": json.dumps(result.get("disease_data", {}).get("care_advices")) if result.get("disease_data") else None,
            "plant": result.get("disease_data", {}).get("plant_name") if result.get("disease_data") else None
        }

        async with httpx.AsyncClient(timeout=5) as client:
            resp = await client.post(HISTORY_URL + "/", json=history_payload)
            if resp.status_code >= 400:
                pass
    except Exception as e:
        pass

    return result

