from pydantic import BaseModel
from typing import Optional, Dict, Any

class PredictionResult(BaseModel):
    disease_id: str
    confidence: float

class PredictionResponse(BaseModel):
    prediction: PredictionResult
    confidence: float
    disease_data: Dict[str, Any]
    request_id: str
    save_needed: bool

class SavePredictionRequest(BaseModel):
    request_id: str
    user_id: str
    cloudinary_url: str
    prediction: Dict[str, Any]
    disease_data: Dict[str, Any]
    weather: Optional[Dict[str, Any]] = None
    tailored_advice: Optional[str] = None
