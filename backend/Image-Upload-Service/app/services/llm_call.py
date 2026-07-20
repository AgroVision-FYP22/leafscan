import json
import re
from app.core.config import GEMINI_API_KEY
import google.generativeai as genai


genai.configure(api_key=GEMINI_API_KEY)

async def get_tailored_care_advices(plant_name, disease_name, care_advices, weather_forecast):
    prompt = f""" 
You are an assistant that specializes in tailoring agricultural care advices for plant diseases. 
Your job is **not to invent new care advices**, but to **filter, adapt, and prioritize** the given care advices 
based on the upcoming 7-day weather forecast.

### Inputs you will receive:
1. **Plant name:** {plant_name}
2. **Disease name:** {disease_name}
3. **General care advices provided by the system:** 
   {care_advices}
4. **7-day weather forecast data (temperature, humidity, rainfall, wind, etc.):**
   {weather_forecast}

### Your Task:
- ONLY use the care advices listed in "General care advices provided by the system".
- Do NOT add or invent any new advice from your own knowledge.
- Rephrase or reorder the given advices so they best fit the specific 7-day weather conditions.
- Highlight which care advices are most important or urgent given the forecast.
- If some advices are less relevant to the upcoming weather, you may omit or mark them as "less critical."
- Your output should be clear, practical, and directly actionable by the farmer.'
- All together give the most 5 appropriate care advices for the next 7 days. Do not exceed 5 advices.

### Output format:
Return a structured JSON object with two fields:
{{
  "plant": "{plant_name}",
  "disease": "{disease_name}",
  "tailored_care_advices": [
    {{
      "advice": "string - adapted advice text",
      "relevance_reason": "string - why this advice is suitable given the forecast"
    }},
    ...
  ]
}}
ONLY return valid JSON, no explanations.
"""
    
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        raw_output = response.text.strip()
        if raw_output.startswith("```"):
            raw_output = re.sub(r"^```[a-zA-Z]*\n?", "", raw_output)
            raw_output = re.sub(r"```$", "", raw_output).strip()
        return json.loads(raw_output)
    except Exception as e:
        pass
