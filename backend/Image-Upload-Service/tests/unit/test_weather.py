import pytest
from unittest.mock import patch
from app.services.weather import fetch_weather_if_needed

@pytest.mark.asyncio
async def test_fetch_weather_with_consent():
    fake_weather = {"temp": 30}
    
    async def mock_get(*args, **kwargs):
        class MockResp:
            status_code = 200
            def json(self): return fake_weather
        return MockResp()

    with patch("httpx.AsyncClient.get", new=mock_get):
        weather = await fetch_weather_if_needed(10.0, 20.0, True)
        assert weather["temp"] == 30

@pytest.mark.asyncio
async def test_fetch_weather_without_consent():
    weather = await fetch_weather_if_needed(10.0, 20.0, False)
    assert weather is None
