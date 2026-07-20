import os
from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from app.models.post import Post
from app.models.comment import Comment 
from app.models.vote import Vote

 
load_dotenv()

def init_mongodb():
    """
    Initialize MongoDB connection and Beanie ODM.
    
    This function sets up the MongoDB database connection using environment variables
    and initializes Beanie with the specified document models for the forum service.
    
    Returns:
        Coroutine: A coroutine that when awaited, completes the Beanie initialization
        
    Raises:
        ValueError: If MONGODB_URI environment variable is not set
    """
     
    mongodb_uri = os.getenv("MONGODB_URI")
     
    database_name = os.getenv("MONGODB_DB_NAME")
    
     
    if not mongodb_uri:
        raise ValueError("MONGODB_URI environment variable is not set.")
    
     
    client = AsyncIOMotorClient(mongodb_uri)
    
    database = client.get_database(database_name) 
    
     
    return init_beanie(database, document_models=[Post,Comment,Vote])