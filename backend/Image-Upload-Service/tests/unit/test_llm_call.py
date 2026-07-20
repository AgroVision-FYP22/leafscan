import pytest
from unittest.mock import patch
from app.services.llm_call import get_tailored_care_advices

@pytest.mark.asyncio
async def test_get_tailored_care_advices():
    fake_output = '{"plant": "Tomato", "disease": "Blight", "tailored_care_advices": [{"advice": "Water carefully", "relevance_reason": "Rain expected"}]}'

    class MockResponse:
        text = fake_output

    with patch("google.generativeai.GenerativeModel.generate_content", return_value=MockResponse()):
        result = await get_tailored_care_advices("Tomato", "Blight", ["Water carefully"], {"temp": 30})
        assert result["plant"] == "Tomato"
        assert result["disease"] == "Blight"
        assert len(result["tailored_care_advices"]) == 1
