from app.models.comment import Comment
from app.models.post import Post
from app.schemas.comment import CommentCreateSchema, CommentUpdateSchema
from fastapi import Response, status
from app.logger import logging
from dotenv import load_dotenv
import os

import requests
import httpx

load_dotenv()

EMAIL_SERVICE_URL = os.getenv("EMAIL_SERVICE_URL", "http://localhost:3000")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")


async def create_comment(comment: CommentCreateSchema, response: Response):
    """
    Create a new comment for a post.
    
    Args:
        comment (CommentCreateSchema): The comment data including content, author_id, and post_id
        response (Response): FastAPI response object for setting status codes
    
    Returns:
        dict: Response with message, data, and errors
    """
    
    if comment is None:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Comment data is required", "data": None, "errors": "Comment data cannot be None"}
    
     
    if not comment.content or not comment.author_id:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Comment data is incomplete", "data": None, "errors": "Content and author_id are required fields"}
    
    try: 
        new_comment:Comment = Comment(**comment.model_dump())

        parent_post = await Post.get(new_comment.post_id)
        if not parent_post:
            response.status_code = status.HTTP_404_NOT_FOUND
            return {"message": "Post not found", "data": None, "errors": f"No post found with the given ID {new_comment.post_id}"}
        
         
        await new_comment.insert()

        
        await parent_post.inc({Post.comment_count: 1})

        

        try:
            payload = {
                "post_title": parent_post.title,
                "comment": new_comment.content,
                "user_id": parent_post.author_id,
                "link": f"{FRONTEND_URL.rstrip('/')}/posts/{str(parent_post.id)}"
            }
            print("sending Email via", EMAIL_SERVICE_URL)
            async with httpx.AsyncClient() as client:
                res = await client.post(
                    f"{EMAIL_SERVICE_URL.rstrip('/')}/send/comment-update",
                    json=payload,
                )
            
        except Exception:
            pass
        response.status_code = status.HTTP_201_CREATED
        return {"message": "Comment created successfully", "data": new_comment, "errors": None}
    except Exception as e:
        logging.error(f"Error creating comment: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to create comment", "data": None, "errors": str(e)}
    
async def delete_comment(comment_id:str, user_id:str, response:Response):
    """
    Delete a comment by its ID, with authorization check.
    
    Args:
        comment_id (str): The ID of the comment to delete
        user_id (str): The ID of the user attempting to delete
        response (Response): FastAPI response object for setting status codes
    
    Returns:
        dict: Response with message, data, and errors
    """
     
    if not comment_id: 
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message":"Comment id is required", "data":None, "errors":"Comment id cannot be empty"}
    if not user_id:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message":"User id is required", "data":None, "errors":"user id cannot be empty"}
    
    try:
         
        selected_comment = await Comment.get(comment_id)
        if not selected_comment:
            response.status_code = status.HTTP_404_NOT_FOUND
            return {"message": "Comment not found", "data": None, "errors": f"No comment found with the given ID {comment_id}"}
        
         
        if user_id != selected_comment.author_id:
            response.status_code = status.HTTP_403_FORBIDDEN
            return {"message":"Unauthorized", "data":None, "errors":"You are not allowed to delete this comment"}
        
 
        parent_post = await Post.get(selected_comment.post_id)
        if not parent_post:
            response.status_code = status.HTTP_404_NOT_FOUND
            return {"message": "Post not found", "data": None, "errors": f"No post found with the given ID {selected_comment.post_id}"}
        
         
        await selected_comment.delete()
        await parent_post.inc({Post.comment_count: -1})  
        response.status_code = status.HTTP_200_OK
        return {"message": "Comment deleted successfully", "data": None, "errors": None}
    except Exception as e:
        logging.error(f"Error deleting comment: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to delete comment", "data": None, "errors": str(e)}
    
# Commented out soft delete functionality - would mark comment as deleted without removing
# async def soft_delete_comment(comment_id:str, user_id:str, response:Response):
#     if not comment_id: 
#         response.status_code = status.HTTP_400_BAD_REQUEST
#         return {"message":"Comment id is required", "data":None, "errors":"Comment id cannot be empty"}
#     if not user_id:
#         response.status_code = status.HTTP_400_BAD_REQUEST
#         return {"message":"User id is required", "data":None, "errors":"user id cannot be empty"}
    
#     try:
#         selected_comment = await Comment.get(comment_id)
#         if user_id != selected_comment.author_id:
#             response.status_code = status.HTTP_403_FORBIDDEN
#             return {"message":"Unauthorized", "data":None, "errors":"You are not allowed to delete this comment"}
        
#         await selected_comment.update({"$set":{Comment.deleted:True, Comment.deleted_at:datetime.now(timezone.utc)}})
#         response.status_code = status.HTTP_200_OK
#         return {"message": "Comment soft deleted successfully", "data": None, "errors": None}
    
#     except Exception as e:
#         logging.error(f"Error soft deleting comment: {e}")
#         response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
#         return {"message": "Failed to soft delete comment", "data": None, "errors": str(e)}
    

async def update_comment(comment_id:str, user_id:str, comment:CommentUpdateSchema, response:Response):
    """
    Update an existing comment's content.
    
    Args:
        comment_id (str): The ID of the comment to update
        user_id (str): The ID of the user attempting to update
        comment (CommentUpdateSchema): The updated comment data
        response (Response): FastAPI response object for setting status codes
    
    Returns:
        dict: Response with message, data, and errors
    """
    
    if not comment_id: 
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message":"Comment id is required", "data":None, "errors":"Comment id cannot be empty"}
    if not user_id:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message":"User id is required", "data":None, "errors":"user id cannot be empty"}
    
    try:
        
        existing_comment = await Comment.get(comment_id)
        if not existing_comment:
            response.status_code = status.HTTP_404_NOT_FOUND
            return {"message": "comment not found", "data": None, "errors": f"No comment found with the given ID {comment_id}"}
        
        
        if user_id != existing_comment.author_id:
            response.status_code = status.HTTP_403_FORBIDDEN
            return {"message":"Unauthorized", "data":None, "errors":"You are not allowed to delete this comment"}
        
         
        updated_comment = comment.model_dump(exclude_unset=True)
        
        
        await existing_comment.update({"$set":{
            Comment.content: updated_comment.get('content',existing_comment.content)
        }})

        response.status_code = status.HTTP_200_OK
        return {"message":"Comment updated successfully", "data":existing_comment, "errors":None}
    
    except Exception as e:
        logging.error(f"Error updating comment: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to update comment", "data": None, "errors": str(e)}
    

async def get_comments_by_post(post_id:str,response:Response):
    """
    Retrieve all comments for a specific post.
    
    Args:
        post_id (str): The ID of the post to get comments for
        response (Response): FastAPI response object for setting status codes
    
    Returns:
        dict: Response with message, data (list of comments), and errors
    """
 
    if not post_id:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message":"Post id is required", "data":None, "errors":"Post id cannot be empty"}
    
    try:
         
        comments = await Comment.find(Comment.post_id == post_id).to_list()
        
         
        if not comments:
            response.status_code = status.HTTP_200_OK
            return {"message": "No comments found for the given post ID", "data": [], "errors": None}
        
        response.status_code = status.HTTP_200_OK
        return {"message": "Comments retrieved successfully", "data": comments, "errors": None}
    
    except Exception as e:
        logging.error(f"Error retrieving comments: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to retrieve comments", "data": None, "errors": str(e)}
