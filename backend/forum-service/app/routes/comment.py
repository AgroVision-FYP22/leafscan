from fastapi import APIRouter, Response
from app.schemas.comment import CommentCreateSchema,CommentUpdateSchema
from app.controllers.comment import create_comment,update_comment,delete_comment,get_comments_by_post

router = APIRouter()

@router.post("/",status_code=201)
async def create_comment_route(comment:CommentCreateSchema, response:Response):
    return await create_comment(comment,response)

@router.get("/{post_id}")
async def get_comments_by_post_route(post_id:str, response:Response):
    return await get_comments_by_post(post_id, response)

@router.put("/{comment_id}")
async def update_comment_route(comment_id:str, user_id:str,comment:CommentUpdateSchema,response:Response):
    return await update_comment(comment_id,user_id,comment, response)

@router.delete("/{comment_id}")
async def delete_comment_route(comment_id:str,user_id:str,response:Response):
    return await delete_comment(comment_id,user_id,response)



