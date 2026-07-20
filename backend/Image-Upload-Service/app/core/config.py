import os
from dotenv import load_dotenv
load_dotenv()

PREDICTION_URL = os.getenv("PREDICTION_URL", "http://localhost:8002")
WEATHER_URL = os.getenv("WEATHER_URL", "http://localhost:8007")
HISTORY_URL = os.getenv("HISTORY_URL", "http://localhost:8006")
CLOUDINARY_CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME", "dkgdqewwv")
CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY", "279294129471126")
CLOUDINARY_API_SECRET = os.getenv("CLOUDINARY_API_SECRET" , "Cf86tBqxwh2Xjohqt9pIeeHGzvs")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyBUV5bvkSdluxlNC5W67_ojPADinfhX1Mg")
ALLOWED = {"image/png", "image/jpeg", "image/jpg"}
TEMP_DIR = "/tmp/cropped"
TIMEOUT = 15