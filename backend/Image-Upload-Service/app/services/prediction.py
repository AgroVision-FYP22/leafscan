import httpx
from app.core.config import PREDICTION_URL, TIMEOUT

async def call_prediction(cropped_bytes: bytes, authorization: str | None, lat: float | None, lon: float | None):
    files = {"file": ("image.png", cropped_bytes, "image/png")}
    data = {}

    if lat is not None and lon is not None:
        data.update({
            "lat": str(lat),
            "lon": str(lon)
        })

    headers = {}
    if authorization:
        headers["Authorization"] = authorization

    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        r = await client.post(f"{PREDICTION_URL}/api/v1/predict", files=files, data=data, headers=headers)
        r.raise_for_status()
        return r.json()
