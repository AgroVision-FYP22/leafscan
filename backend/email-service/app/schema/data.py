from pydantic import BaseModel

class DiseaseData(BaseModel):
    causes: str
    care_advices:str
    description: str
    disease_name:str
    plant_name:str
    spread_mechanisms: str
    symptoms: str
    confidence: float
