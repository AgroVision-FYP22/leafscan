from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb+srv://pulinduv:Orientpax12345@cluster0.uqf1b.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0")
DB_NAME = os.getenv("DB_NAME", "test")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]
history_collection = db["history"]
print("MongoDB connection initialized")