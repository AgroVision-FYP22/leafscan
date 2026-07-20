import asyncio
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

async def test_get_user_history():
    response = client.get("/history/user123")
    print("Status Code:", response.status_code)
    print("Response JSON:", response.json())

if __name__ == "__main__":
    asyncio.run(test_get_user_history())