from fastapi import Response,status
from app.models.comment import Comment
from app.models.post import Post
from app.models.vote import Vote
from app.schemas.vote import VoteCreateSchema
from app.logger import logging


async def add_vote(vote:VoteCreateSchema, response: Response):
    """
    Creates a new vote for a post or comment.
    
    Args:
        vote: VoteCreateSchema containing vote data (user_id, target_type, target_id, vote_type)
        response: FastAPI Response object for setting status codes
        
    Returns:
        Dict with message, data, and errors fields
    """
    # Validate vote data exists
    if vote is None:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Vote data is required", "data": None, "errors": "Vote data cannot be None"}
    
    # Validate required fields and vote_type (0=downvote, 1=upvote)
    if not vote.user_id or not vote.target_type or not vote.target_id or vote.vote_type not in [0, 1]:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Invalid vote data", "data": None, "errors": "User ID, target type, target ID and vote type are required fields"}
    
    try:
        # Check if user has already voted on this target to prevent duplicate votes
        existing_vote = await Vote.find_one({"user_id": vote.user_id, "target_type": vote.target_type, "target_id": vote.target_id})
        if existing_vote:
            response.status_code = status.HTTP_400_BAD_REQUEST
            return {"message": "Vote already exists", "data": None, "errors": f"You have already voted on this {vote.target_type}"}
        
        # Create new vote instance from schema data
        new_vote = Vote(**vote.model_dump())
        

        if vote.target_type == "post":
            # Find the target post and update vote counts
            post = await Post.get(vote.target_id)
            if not post:
                response.status_code = status.HTTP_404_NOT_FOUND
                return {"message": "Post not found", "data": None, "errors": "Post does not exist"}
            if post:
                # Increment appropriate vote counter based on vote type
                if vote.vote_type == 1:  # Upvote
                    post.upvote_count += 1
                else:  # Downvote
                    post.downvote_count += 1
                await post.save()
        elif vote.target_type == "comment":
            # Find the target comment and update vote counts
            comment = await Comment.get(vote.target_id)
            if comment:
                # Increment appropriate vote counter based on vote type
                if vote.vote_type == 1:  # Upvote
                    comment.upvote_count += 1
                else:  # Downvote
                    comment.downvote_count += 1
                await comment.save()
        else:
            # Invalid target type provided
            response.status_code = status.HTTP_400_BAD_REQUEST
            return {"message": "Invalid target type", "data": None, "errors": "Target type must be either 'post' or 'comment'"}
        
        # Save the new vote to database
        await new_vote.insert()
        response.status_code = status.HTTP_201_CREATED
        return {"message": "Vote created successfully", "data": new_vote, "errors": None}
    except Exception as e:
        logging.error(f"Error creating vote: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to create vote", "data": None, "errors": str(e)}




async def delete_vote(user_id:str, target_type:str, target_id:str, response:Response):
    """
    Deletes a user's vote on a specific target and updates vote counts.
    
    Args:
        user_id: ID of the user who created the vote
        target_type: Type of target ("post" or "comment")
        target_id: ID of the target being voted on
        response: FastAPI Response object
        
    Returns:
        Dict with message, data, and errors fields
    """
    # Validate input parameters
    if user_id is None:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "User ID is required", "data": None, "errors": "User ID cannot be None"}
    if target_type not in ["post", "comment"]:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Invalid target type", "data": None, "errors": "Target type must be either 'post' or 'comment'"}
    if target_id is None:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Target ID is required", "data": None, "errors": "Target ID cannot be None"}
    
    try:
        # Find the vote to be deleted
        vote = await Vote.find_one({"user_id": user_id, "target_type": target_type, "target_id": target_id})
        if not vote:
            response.status_code = status.HTTP_404_NOT_FOUND
            return {"message": "Vote not found", "data": None, "errors": "Vote does not exist"}
        
        if vote.target_type == "post":
            # Update post vote counts by decrementing the appropriate counter
            post = await Post.get(vote.target_id)
            if not post:
                response.status_code = status.HTTP_404_NOT_FOUND
                return {"message": "Post not found", "data": None, "errors": "Post does not exist"}
            if post:
                # Decrement the vote counter that was previously incremented
                if vote.vote_type == 1:  # Was an upvote
                    post.upvote_count -= 1
                else:  # Was a downvote
                    post.downvote_count -= 1
                await post.save()
        elif vote.target_type == "comment":
            # Update comment vote counts by decrementing the appropriate counter
            comment = await Comment.get(vote.target_id)
            if comment:
                # Decrement the vote counter that was previously incremented
                if vote.vote_type == 1:  # Was an upvote
                    comment.upvote_count -= 1
                else:  # Was a downvote
                    comment.downvote_count -= 1
                await comment.save()
        
        # Remove the vote from database
        await vote.delete()
        response.status_code = status.HTTP_204_NO_CONTENT
        return {"message": "Vote deleted successfully", "data": None, "errors": None}
    except Exception as e:
        logging.error(f"Error deleting vote: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to delete vote", "data": None, "errors": str(e)}
    

async def remove_vote(vote_id:str, user_id:str, response:Response):
    """
    Removes a vote by vote ID with ownership verification.
    
    Args:
        vote_id: ID of the vote to remove
        user_id: ID of the user attempting to remove the vote
        response: FastAPI Response object
        
    Returns:
        Dict with message, data, and errors fields
    """
    # Validate required parameters
    if vote_id is None:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Vote ID is required", "data": None, "errors": "Vote ID cannot be None"}
    if user_id is None:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "User ID is required", "data": None, "errors": "User ID cannot be None"}
    
    try: 
        # Find vote by ID
        vote = await Vote.get(vote_id)
        if not vote:
            response.status_code = status.HTTP_404_NOT_FOUND
            return {"message": "Vote not found", "data": None, "errors": "Vote does not exist"}
        
        # Verify ownership - users can only remove their own votes
        if vote.user_id != user_id:
            response.status_code = status.HTTP_403_FORBIDDEN
            return {"You can only remove your own votes": "Forbidden", "data": None, "errors": "forbidden"}
        
        if vote.target_type == "post":
            # Update post vote counts by reversing the vote effect
            post = await Post.get(vote.target_id)
            if not post:
                response.status_code = status.HTTP_404_NOT_FOUND
                return {"message": "Post not found", "data": None, "errors": "Post does not exist"}
            if post:
                # Reverse the vote's effect on counters
                if vote.vote_type == 1:  # Remove upvote
                    post.upvote_count -= 1
                else:  # Remove downvote
                    post.downvote_count -= 1
                await post.save()
        elif vote.target_type == "comment":
            # Update comment vote counts by reversing the vote effect
            comment = await Comment.get(vote.target_id)
            if comment:
                # Reverse the vote's effect on counters
                if vote.vote_type == 1:  # Remove upvote
                    comment.upvote_count -= 1
                else:  # Remove downvote
                    comment.downvote_count -= 1
                await comment.save()
        
        # Delete the vote from database
        await vote.delete()
        response.status_code = status.HTTP_200_OK
        return {"message": "Vote removed successfully", "data": None, "errors": None}
    except Exception as e:
        logging.error(f"Error removing vote: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to remove vote", "data": None, "errors": str(e)}
    
async def has_voted(user_id:str, target_type:str, target_id:str, response:Response):
    """
    Checks if a user has voted on a specific target.
    
    Args:
        user_id: ID of the user to check
        target_type: Type of target ("post" or "comment")
        target_id: ID of the target to check
        response: FastAPI Response object
        
    Returns:
        Dict with vote status information including vote type if voted
    """
    # Validate input parameters
    if user_id is None:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "User ID is required", "data": None, "errors": "User ID cannot be None"}
    if target_type not in ["post", "comment"]:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Invalid target type", "data": None, "errors": "Target type must be either 'post' or 'comment'"}
    if target_id is None:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Target ID is required", "data": None, "errors": "Target ID cannot be None"}
    
    try:
        # Search for existing vote by user on the target
        vote = await Vote.find_one({"user_id": user_id, "target_type": target_type, "target_id": target_id})
        if vote:
            # User has voted - return vote details
            response.status_code = status.HTTP_200_OK
            return {"message": "User has voted", "data":{"voted":True, "type":vote.vote_type}, "errors": None}
        else:
            # User has not voted on this target
            response.status_code = status.HTTP_200_OK
            return {"message": f"User has not voted {target_type}", "data": {"voted":False, "type":None}, "errors": None}
    except Exception as e:
        logging.error(f"Error checking vote status: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to check vote status", "data": None, "errors": str(e)}
    
async def toggle_vote(user_id:str, target_type: str, target_id:str, response:Response):
    """
    Toggles a user's vote between upvote and downvote on a target.
    
    Args:
        user_id: ID of the user toggling the vote
        target_type: Type of target ("post" or "comment")
        target_id: ID of the target being voted on
        response: FastAPI Response object
        
    Returns:
        Dict with message, data, and errors fields
    """
    # Validate input parameters
    if user_id is None:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "User ID is required", "data": None, "errors": "User ID cannot be None"}
    if target_type not in ["post", "comment"]:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Invalid target type", "data": None, "errors": "Target type must be either 'post' or 'comment'"}
    if target_id is None:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Target ID is required", "data": None, "errors": "Target ID cannot be None"}
    
    try:
        # Find existing vote to toggle
        existing_vote = await Vote.find_one({"user_id": user_id, "target_type": target_type, "target_id": target_id})
        
        if existing_vote:
            # Get the target object (post or comment) for updating vote counts
            target = None
            if target_type == "post":
                target = await Post.get(target_id)
            elif target_type == "comment":
                target = await Comment.get(target_id)
            
            # Toggle vote type and update counters accordingly
            if existing_vote.vote_type == 1:  # Currently upvoted, change to downvote
                if target:
                    # Decrease upvote count (with minimum 0) and increase downvote count
                    target.upvote_count = max(target.upvote_count-1,0)
                    target.downvote_count += 1
                existing_vote.vote_type = 0  # Set to downvote
            else:  # Currently downvoted, change to upvote
                existing_vote.vote_type = 1  # Set to upvote
                if target:
                    # Decrease downvote count (with minimum 0) and increase upvote count
                    target.downvote_count = max(target.downvote_count-1,0)
                    target.upvote_count += 1
            
            # Save changes to both target and vote
            await target.save() if target else None
            await existing_vote.save()
            response.status_code = status.HTTP_200_OK
            return {"message": "Vote toggled successfully", "data": None, "errors": None}
        else:
            # No existing vote found to toggle
            response.status_code = status.HTTP_404_NOT_FOUND
            return {"message": "Vote not found", "data": None, "errors": "Vote does not exist"}
    except Exception as e:
        logging.error(f"Error toggling vote: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to toggle vote", "data": None, "errors": str(e)}