import httpx
from app.core.config import WEATHER_URL, TIMEOUT

async def fetch_weather_if_needed(lat: float | None, lon: float | None):
    if lat is None or lon is None:
        return None
    
    timeout = httpx.Timeout(30.0, read=20.0)

    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        r = await client.get(f"{WEATHER_URL}/forecast", params={"latitude": lat, "longitude": lon})
        if r.status_code == 200:
            return r.json()
    return None
