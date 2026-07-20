import os
from dotenv import load_dotenv
import httpx

load_dotenv()
EMAIL_SERVICE_URL = os.getenv("EMAIL_SERVICE_URL")

async def send_email(email_data):
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{EMAIL_SERVICE_URL}/send/prediction-update", json=email_data)
            response.raise_for_status()
    except httpx.HTTPError as e:
        # Propagate as runtime error for upstream handling
        raise RuntimeError(f"Failed to send email: {e}")
    except Exception as e:
        raise RuntimeError(f"An unexpected error occurred: {e}")

def create_email_data(result, user_id: str | None):
    if not result:
        # No result data provided; downstream will handle missing fields.
        result = {}
    
    disease_data = result.get("disease_data", {
        "plant_name": "Unknown Plant",
        "disease_name": "Unknown Disease",
        "causes": "No causes available.",
        "care_advices": "No care advices available.",
        "symptoms": "No symptoms available.",
        "spread_mechanisms": "No spread mechanisms available.",
        "description": "No description available."
    })

    plant_name = disease_data.get("plant_name", "Unknown Plant")
    disease_name = disease_data.get("disease_name", "Unknown Disease")
    confidence = result.get("confidence", 0)
    image_url = result.get("cloudinary_url", "")
    causes = disease_data.get("causes", "No causes available.")
    care_advices = disease_data.get("care_advices", "No care advices available.")
    symptoms = disease_data.get("symptoms", "No symptoms available.")
    spread_mechanisms = disease_data.get("spread_mechanisms", "No spread mechanisms available.")
    description = disease_data.get("description", "No description available.")

    # care_advices may be a list or string; handle accordingly
    advice_text = ""

    if len(care_advices) > 0 and  isinstance(care_advices, list):
        for  idx, advice in enumerate(care_advices):
            if isinstance(advice, dict):
                advice_text += f"{idx + 1}. {advice.get('advice')}\n"
    
    if not causes or len(causes) == 0:
        causes = "No causes available."
    if not care_advices or len(care_advices) == 0:
        care_advices = "No care advices available."
    if not symptoms or len(symptoms) == 0:
        symptoms = "No symptoms available."
    if not spread_mechanisms or len(spread_mechanisms) == 0:
        spread_mechanisms = "No spread mechanisms available." 

 
    
    return {
        "user_id": user_id, 
        "image_url": image_url,
        "diseaseData" : {
            "plant_name": plant_name,
            "disease_name": disease_name,
            "confidence": round(float(confidence) * 100, 2),
            "causes": causes,
            "care_advices": advice_text if len(care_advices) > 0 else "No care advices available.",
            "symptoms": symptoms,
            "spread_mechanisms": spread_mechanisms,
            "description": description
        }
    }