from fastapi import APIRouter, Response
from app.schemas.vote import VoteCreateSchema
from app.controllers.vote import add_vote, delete_vote, has_voted,toggle_vote

router = APIRouter()

@router.post("/",status_code=201)
async def create_vote_route(vote: VoteCreateSchema, response: Response):
    return await add_vote(vote, response)

@router.put("/toggle", status_code=200)
async def toggle_vote_route(user_id:str,target_type:str, target_id:str, response: Response):
    return await toggle_vote(user_id, target_type, target_id, response)

@router.delete("/", status_code=204)
async def delete_vote_route(user_id: str, target_id:str, target_type:str,response: Response):
    return await delete_vote(user_id, target_type, target_id, response)

@router.get("/check", status_code=200)
async def has_voted_route(user_id: str, target_type: str, target_id: str, response: Response):
    return await has_voted(user_id, target_type, target_id, response)


