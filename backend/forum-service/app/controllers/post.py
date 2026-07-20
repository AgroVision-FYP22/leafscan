from app.logger import logging
from bson import ObjectId
from typing import Optional, List
from app.models.comment import Comment
from app.models.vote import Vote
from app.schemas.post import PostCreateSchema
from fastapi import Response, status
from app.models.post import Post
from app.config.cloudinary import delete_image
from app.config.opensearch import os_client, index_name

async def create_post(post: PostCreateSchema, response: Response): 
    """
    Create a new post and index it in OpenSearch.
    
    Args:
        post: Post data schema containing title, content, author_id, plant_name, etc.
        response: FastAPI response object to set status codes
        
    Returns:
        dict: Response with message, data, and errors
    """
    
    if post is None:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Post data is required", "data": None, "errors": "Post data cannot be None"}
    
    if not post.title or not post.content or not post.author_id or not post.plant_name:
        #logging.error("Post data is incomplete")
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Post data is incomplete", "data": None, "errors": "Title, content, plant name and author_id are required fields"}
    
    try:
        # Create new post instance and insert into database
        new_post = Post(**post.model_dump())
        await new_post.insert()
        
        # Index the post in OpenSearch for full-text search capabilities
        # Combines tags into a single searchable string
        os_client.index(
            index=index_name,
            id=str(new_post.id),
            body={"title": new_post.title,"content": new_post.content,"plant_name": new_post.plant_name, "tags": " ".join(new_post.tags) if new_post.tags else ""},
        )
        response.status_code = status.HTTP_201_CREATED
        return {"message": "Post created successfully", "data": new_post, "errors": None}
    except Exception as e:
        logging.error(f"Error creating post: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to create post", "data": None, "errors": str(e)}
    
async def update_post(post_id:str,user_id: str, post: PostCreateSchema, response: Response):
    """
    Update an existing post with authorization check and OpenSearch sync.
    
    Args:
        post_id: ID of the post to update
        user_id: ID of the user making the request
        post: Updated post data
        response: FastAPI response object
        
    Returns:
        dict: Response with message, data, and errors
    """
    # Validate required parameters
    if not post_id:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Post ID is required", "data": None, "errors": "Post ID cannot be None"}
    if not user_id:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "User ID is required", "data": None, "errors": "User ID cannot be None"}
    
    try: 
        # Fetch existing post from database
        existing_post = await Post.get(post_id)
        if not existing_post:
            response.status_code = status.HTTP_404_NOT_FOUND
            return {"message": "Post not found", "data": None, "errors": f"No post found with the given ID {post_id}"}
        
        # Authorization check - only post author can update
        if existing_post.author_id != user_id:
            response.status_code = status.HTTP_403_FORBIDDEN
            return {"message": "Unauthorized", "data": None, "errors": "You are not allowed to update this post"}
        
        # Extract only fields that were provided (exclude unset values)
        updated_post = post.model_dump(exclude_unset=True)
        
        # Update post with new values, falling back to existing values if not provided
        await existing_post.update({"$set":{Post.title: updated_post.get("title", existing_post.title),
                                             Post.content: updated_post.get("content", existing_post.content),
                                             Post.image_urls: updated_post.get("image_urls", existing_post.image_urls),
                                             Post.plant_name: updated_post.get("plant_name", existing_post.plant_name),
                                             Post.tags: updated_post.get("tags", existing_post.tags)}})

        # Sync changes to OpenSearch index for search functionality
        os_client.update(
            index=index_name,
            id=str(existing_post.id),
            body= {
                "doc" :{
                    "title": updated_post.get("title", existing_post.title),
                    "content": updated_post.get("content", existing_post.content),
                    "plant_name": updated_post.get("plant_name", existing_post.plant_name),
                    "tags": " ".join(updated_post.get("tags", existing_post.tags)) if updated_post.get("tags") else ""
                }
            }
        )
        response.status_code = status.HTTP_200_OK
        return {"message": "Post updated successfully", "data": existing_post, "errors": None}
    except Exception as e:
        logging.error(f"Error updating post: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to update post", "data": None, "errors": str(e)}

async def get_post_by_id(post_id: str, response: Response):
    """
    Retrieve a single post by its ID.
    
    Args:
        post_id: ID of the post to retrieve
        response: FastAPI response object
        
    Returns:
        dict: Response with message, data, and errors
    """
    if not post_id:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Post ID is required", "data": None, "errors": "Post ID cannot be None"}
    
    try:
        post = await Post.get(post_id)
        if not post:
            response.status_code = status.HTTP_404_NOT_FOUND
            return {"message": "Post not found", "data": None, "errors": f"No post found with the given ID {post_id}"}
        
        response.status_code = status.HTTP_200_OK
        return {"message": "Post retrieved successfully", "data": post, "errors": None}
    except Exception as e:
        logging.error(f"Error retrieving post: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to retrieve post", "data": None, "errors": str(e)}
    
async def get_recent_posts(response:Response, start: int = 0, offset: int = 10):
    """
    Get recent posts with pagination, sorted by creation date (newest first).
    
    Args:
        response: FastAPI response object
        start: Starting position for pagination (default: 0)
        offset: Number of posts to return (default: 10)
        
    Returns:
        dict: Response with message, data, and errors
    """
    try:
        # Find posts sorted by creation date descending, with pagination
        posts =await Post.find().sort("-created_at").skip(start).limit(offset).to_list()
        if not posts:
            response.status_code = status.HTTP_200_OK
            return {"message": "No posts found", "data": [], "errors": "No posts available"}
        response.status_code = status.HTTP_200_OK
        return {"message": "Recent posts retrieved successfully", "data": posts, "errors": None}
    except Exception as e:
        logging.error(f"Error retrieving recent posts: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to retrieve recent posts", "data": None, "errors": str(e)}

async def get_recent_posts_count(response: Response):
    """
    Get the total count of posts in the database.
    
    Args:
        response: FastAPI response object
        
    Returns:
        dict: Response with message, data (count), and errors
    """
    try:
        count = await Post.count()
        if count == 0:
            response.status_code = status.HTTP_200_OK
            return {"message": "No posts found", "data": 0, "errors": "No posts available"}
        
        response.status_code = status.HTTP_200_OK
        return {"message": "Recent posts count retrieved successfully", "data": count, "errors": None}
    except Exception as e:
        logging.error(f"Error retrieving recent posts count: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to retrieve recent posts count", "data": None, "errors": str(e)}
    
async def get_posts_by_author(author_id: str, response: Response):
    """
    Retrieve all posts by a specific author, sorted by creation date.
    
    Args:
        author_id: ID of the author whose posts to retrieve
        response: FastAPI response object
        
    Returns:
        dict: Response with message, data, and errors
    """
    if not author_id:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Author ID is required", "data": None, "errors": "Author ID cannot be None"}
    
    try:
        # Find all posts by author, sorted by creation date descending
        posts = await Post.find({"author_id": author_id}).sort("-created_at").to_list()
        if not posts:
            response.status_code = status.HTTP_200_OK
            return {"message": "No posts found for this author", "data": [], "errors": f"No posts found for author with ID {author_id}"}
        
        response.status_code = status.HTTP_200_OK
        return {"message": "Posts by author retrieved successfully", "data": posts, "errors": None}
    except Exception as e:
        logging.error(f"Error retrieving posts by author: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to retrieve posts by author", "data": None, "errors": str(e)}
    

async def delete_post(post_id: str, user_id: str, response: Response):
    """
    Permanently delete a post and all associated data (comments, votes, images).
    
    Args:
        post_id: ID of the post to delete
        user_id: ID of the user requesting deletion
        response: FastAPI response object
        
    Returns:
        dict: Response with message, data, and errors
    """
    if not post_id:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Post ID is required", "data": None, "errors": "Post ID cannot be None"}
    if not user_id:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "User ID is required", "data": None, "errors": "User ID cannot be None"}
    
    try:
        post = await Post.get(post_id)
        if not post:
            response.status_code = status.HTTP_404_NOT_FOUND
            return {"message": "Post not found", "data": None, "errors": f"No post found with the given ID {post_id}"}
        
        # Authorization check - only post author can delete
        if post.author_id != user_id:
            response.status_code = status.HTTP_403_FORBIDDEN
            return {"message": "Unauthorized", "data": None, "errors": "You are not allowed to delete this post"}
        
        # Delete associated images from cloud storage
        image_urls = post.image_urls
        if image_urls and len(image_urls) > 0:
            for url in image_urls:
                await delete_image(url)

        # Delete all comments associated with the post
        await Comment.find(Comment.post_id == post_id).delete_many()

        # Delete all the votes associated with the post
        await Vote.find(Vote.target_id == post_id and Vote.target_type == 'post').delete_many()

        # Delete the post from database
        await post.delete()

        # Remove post from OpenSearch index
        os_client.delete(
            index=index_name,
            id=str(post.id)
        )

        response.status_code = status.HTTP_200_OK
        return {"message": "Post deleted successfully", "data": None, "errors": None}
    except Exception as e:
        logging.error(f"Error deleting post: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to delete post", "data": None, "errors": str(e)}

async def get_posts_by_tag_and_plant_name(query: str, start:int, limit:int,response: Response):
    """
    Search posts by tags and plant names using OpenSearch multi-match query.
    
    Args:
        query: Search query to match against tags and plant_name
        start: Starting position for pagination
        limit: Maximum number of results to return
        response: FastAPI response object
        
    Returns:
        dict: Response with message, data, and errors
    """
    if not query:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Query is required", "data": None, "errors": "Query cannot be None"}
    
    try:
        # OpenSearch query with pagination and multi-match on specific fields
        os_query = {
            'from': max(0, start-1),  # Ensure non-negative offset
            'size': limit,
            'query': {
                'multi_match': {
                    'query': query,
                    'fields': ['tags', 'plant_name']  # Search only in tags and plant_name
                }
            }
        }
        search_results = os_client.search(index=index_name, body=os_query)
        
        # Extract post IDs from search results
        post_ids = [hit['_id'] for hit in search_results['hits']['hits']]
        if not post_ids:
            response.status_code = status.HTTP_200_OK
            return {"message": "No posts found matching the query", "data": [], "errors": f"No posts found matching the query {query}"}
        
        # Create mapping to preserve OpenSearch relevance order
        id_order = {str(_id):i for i, _id in enumerate(post_ids)}
       
        # Convert string IDs to ObjectId for MongoDB query
        post_ids = [ObjectId(_id) for _id in post_ids]
        posts = await Post.find({"_id": {"$in": post_ids}}).to_list()
        
        # Sort posts according to OpenSearch relevance order
        posts.sort(key=lambda x: id_order[str(x.id)])
        if not posts:
            response.status_code = status.HTTP_200_OK
            return {"message": "No posts found matching the query", "data": [], "errors": f"No posts found matching the query {query}"}
        response.status_code = status.HTTP_200_OK
        return {"message": "Posts matching the query retrieved successfully", "data": posts, "errors": None}

    except Exception as e:
        logging.error(f"Error retrieving posts by tag and plant name: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to retrieve posts by tag and plant name", "data": None, "errors": str(e)}
    
async def get_posts_count_by_tag_and_plant_name(query: str, response: Response):
    """
    Get count of posts matching tags and plant names query.
    
    Args:
        query: Search query to match against tags and plant_name
        response: FastAPI response object
        
    Returns:
        dict: Response with message, data (count), and errors
    """
    if not query:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Query is required", "data": None, "errors": "Query cannot be None"}

    try:
        # OpenSearch query to get total count
        os_query = {
            'query': {
                'multi_match': {
                    'query': query,
                    'fields': ['tags', 'plant_name']
                }
            }
        }
        search_results = os_client.search(index=index_name, body=os_query)
        post_ids = [hit['_id'] for hit in search_results['hits']['hits']]

        count = len(post_ids)
        if count == 0:
            response.status_code = status.HTTP_200_OK
            return {"message": "No posts found matching the query", "data": 0, "errors": f"No posts found matching the query {query}"}

        response.status_code = status.HTTP_200_OK
        return {"message": "Posts count matching the query retrieved successfully", "data": count, "errors": None}

    except Exception as e:
        logging.error(f"Error retrieving posts count by tag and plant name: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to retrieve posts count by tag and plant name", "data": None, "errors": str(e)}
    
async def get_posts_by_matching_anything(query: str, start:int, limit:int, response: Response):
    """
    Search posts across all fields (title, content, plant_name, tags) using OpenSearch.
    
    Args:
        query: Search query to match against all searchable fields
        start: Starting position for pagination
        limit: Maximum number of results to return
        response: FastAPI response object
        
    Returns:
        dict: Response with message, data, and errors
    """
    if not query:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Query is required", "data": None, "errors": "Query cannot be None",}

    try:
        # OpenSearch query with multi-match across all indexed fields
        os_query = {
            'from': max(0, start-1),  # Ensure non-negative offset
            'size': limit,
            'query': {
                'multi_match': {
                    'query': query,
                    'fields': ['title', 'content', 'plant_name', 'tags']  # Search all fields
                }
            }
        }
        search_results = os_client.search(index=index_name, body=os_query)
        
        # Extract post IDs and preserve search relevance order
        post_ids = [hit['_id'] for hit in search_results['hits']['hits']]
        id_order = {str(_id):i for i, _id in enumerate(post_ids)}
        
        # Convert to ObjectIds and fetch from database
        post_ids = [ObjectId(_id) for _id in post_ids]
        posts = await Post.find({"_id": {"$in": post_ids}}).to_list()
        
        # Maintain OpenSearch relevance order
        posts.sort(key=lambda x: id_order[str(x.id)])

        if not posts:
            response.status_code = status.HTTP_200_OK
            return {"message": "No posts found matching the query", "data": [], "errors": f"No posts found matching the query {query}",}

        response.status_code = status.HTTP_200_OK
        return {"message": "Posts matching the query retrieved successfully", "data": posts, "errors": None,}

    except Exception as e:
        logging.error(f"Error retrieving posts by query: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to retrieve posts by query", "data": None, "errors": str(e)}
    

async def get_posts_count_by_matching_anything(query: str, response: Response):
    """
    Get count of posts matching query across all searchable fields.
    
    Args:
        query: Search query to match against all fields
        response: FastAPI response object
        
    Returns:
        dict: Response with message, data (count), and errors
    """
    if not query:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "Query is required", "data": None, "errors": "Query cannot be None"}

    try:
        # OpenSearch query without pagination for count
        os_query = {
            'query': {
                'multi_match': {
                    'query': query,
                    'fields': ['title', 'content', 'plant_name', 'tags']
                }
            }
        }
        search_results = os_client.search(index=index_name, body=os_query)
        post_ids = [hit['_id'] for hit in search_results['hits']['hits']]
        count = len(post_ids)
        if count == 0:
            response.status_code = status.HTTP_200_OK
            return {"message": "No posts found matching the query", "data": 0, "errors": f"No posts found matching the query {query}"}

        response.status_code = status.HTTP_200_OK
        return {"message": "Posts count matching the query retrieved successfully", "data": count, "errors": None}

    except Exception as e:
        logging.error(f"Error retrieving posts count by matching anything: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {"message": "Failed to retrieve posts count by matching anything", "data": None, "errors": str(e)}

async def get_related_posts(tags: Optional[str], plant_name: Optional[str], response: Response):
    """
    Find posts related by tags or plant name for recommendation purposes.
    
    Args:
        tags: Comma-separated string or list of tags to find related posts
        plant_name: Plant name to find related posts
        response: FastAPI response object
        
    Returns:
        dict: Response with message, data, and errors
    """
    if not tags and not plant_name:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {
            "message": "Tag or plant name is required",
            "data": None,
            "errors": "Missing required fields"
        }

    posts = []

    try:
        # Process tags parameter - handle both string and list formats
        if tags:
            if isinstance(tags, str):
                # Split comma-separated string into list of tags
                tags = [tag.strip() for tag in tags.split(",") if tag.strip()]
            elif isinstance(tags, list):
                # Clean up list of tags
                tags = [tag.strip() for tag in tags if tag.strip()]
            else:
                response.status_code = status.HTTP_400_BAD_REQUEST
                return {
                    "message": "Invalid tags format",
                    "data": None,
                    "errors": "Tags must be a string or a list"
                }
            if not isinstance(tags, list):
                response.status_code = status.HTTP_400_BAD_REQUEST
                return {
                    "message": "Tags must be a list",
                    "data": None,
                    "errors": "Invalid tags format"
                }
            
            # Find posts for each tag (limit 2 per tag to avoid overwhelming results)
            for tag in tags:
                tag_results = await Post.find({"tags": tag}).limit(2).to_list()
                posts.extend(tag_results)

        # Find posts with matching plant name
        if plant_name:
            plant_results = await Post.find({"plant_name": plant_name}).limit(2).to_list()
            posts.extend(plant_results)

        if not posts:
            response.status_code = status.HTTP_200_OK
            return {
                "message": "No related posts found",
                "data": [],
                "errors": "No related posts found"
            }

        response.status_code = status.HTTP_200_OK
        return {
            "message": "Related posts retrieved successfully",
            "data": posts,
            "errors": None
        }

    except Exception as e:
        logging.error(f"Error retrieving related posts: {e}")
        response.status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        return {
            "message": "Failed to retrieve related posts",
            "data": None,
            "errors": str(e)
        }