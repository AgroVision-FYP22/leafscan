import asyncio
from database import history_collection

async def check():
    result = await history_collection.find_one({"user_id": "user123"})
    print("Database record for user123:", result)

if __name__ == "__main__":
    asyncio.run(check())