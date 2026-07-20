import os
from dotenv import load_dotenv
import httpx

load_dotenv()

AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL")

async def get_user_details(user_id: str):
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                f"{AUTH_SERVICE_URL}/get-user",
                json={"user_id": user_id},
                timeout=10.0
            )

        if resp.status_code != 200:
            raise Exception("Failed to fetch user data from auth service.")

        user_info = resp.json().get("user", {}).get("user_metadata", {})
        email = user_info.get("email", "")
        name = user_info.get("name", "User")

        return email, name

    except Exception as e:
        raise RuntimeError(e)