from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

 
class HistoryCreate(BaseModel):
    user_id: str                   
    image_url: str                 
    prediction: str                
    confidence: float              
    created_at: datetime = Field(default_factory=datetime.utcnow)  
    disease: Optional[str] = None
    description: Optional[str] = None 
    plant: Optional[str] = None
    treatment: Optional[str] = None


 
class HistoryResponse(HistoryCreate):
    id: str = Field(alias="_id")    
    class Config:
        orm_mode = True
        allow_population_by_field_name = True
