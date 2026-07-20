from typing import List, Optional
from fastapi import APIRouter, Response
from app.schemas.post import PostCreateSchema

router = APIRouter()

from app.controllers.post import create_post, delete_post, get_post_by_id, get_posts_by_author, get_recent_posts, update_post, get_posts_by_matching_anything, get_posts_by_tag_and_plant_name, get_posts_count_by_tag_and_plant_name, get_posts_count_by_matching_anything, get_recent_posts_count, get_related_posts

@router.post("/", status_code=201)
async def create_post_route(post: PostCreateSchema, response: Response):
    return await create_post(post, response)

@router.get("/latest", status_code=200)
async def get_recent_posts_route(response: Response, start:int, limit: int):
    return await get_recent_posts(response,start=start, offset = limit)

@router.get("/latest/count", status_code=200)
async def get_recent_posts_count_route(response: Response):
    return await get_recent_posts_count(response)

@router.get("/related", status_code=200)
async def get_related_posts_route(tags: Optional[str], plant_name: Optional[str], response: Response):
    return await get_related_posts(tags, plant_name, response)

@router.get("/filter", status_code=200)
async def get_posts_by_tag_and_plant_name_route(query: str, response: Response,start:int, limit:int):
    return await get_posts_by_tag_and_plant_name(query, start, limit,response)

@router.get("/filter/count", status_code=200)
async def get_posts_count_by_tag_and_plant_name_route(query: str, response: Response):
    return await get_posts_count_by_tag_and_plant_name(query, response)

@router.get("/search", status_code=200)
async def get_posts_by_query_route(query: str, response: Response, start:int,limit:int ):
    return await get_posts_by_matching_anything(query,start,limit, response)

@router.get("/search/count", status_code=200)
async def get_posts_count_by_query_route(query: str, response: Response):
    return await get_posts_count_by_matching_anything(query, response)

@router.get("/author/{author_id}", status_code=200)
async def get_posts_by_author_route(author_id: str, response: Response):
    return await get_posts_by_author(author_id, response)

@router.get("/{post_id}", status_code=200)
async def get_post_by_id_route(post_id: str, response: Response):
    return await get_post_by_id(post_id, response)

@router.put("/{post_id}", status_code=200)
async def update_post_route(post_id: str, user_id: str,post: PostCreateSchema, response: Response):
    return await update_post(post_id,user_id, post, response)

@router.delete("/{post_id}", status_code=200)
async def delete_post_route(post_id: str, user_id: str, response: Response):
    return await delete_post(post_id, user_id, response)



