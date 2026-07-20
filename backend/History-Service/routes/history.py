from fastapi import APIRouter, HTTPException
from typing import List
from database import history_collection
from models import HistoryCreate, HistoryResponse
import datetime

router = APIRouter(prefix="/history", tags=["History"])

@router.post("/", response_model=HistoryResponse)
async def add_history(item: HistoryCreate):
    doc = item.dict()
    result = await history_collection.insert_one(doc)
    if result.inserted_id:
        doc["_id"] = str(result.inserted_id)
        return HistoryResponse(**doc)
    raise HTTPException(status_code=500, detail="Failed to add history record")



@router.get("/{user_id}", response_model=List[HistoryResponse])
async def get_user_history(user_id: str):
    records = []
    async for record in history_collection.find({"user_id": user_id}).sort("created_at", -1):
        record["_id"] = str(record["_id"])
        records.append(HistoryResponse(**record))
    return records
