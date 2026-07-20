from dotenv import load_dotenv
import os

load_dotenv()

configuration = {
    "redis_url": os.getenv("REDIS_URL", "redis://localhost:6379/0"),
    "auth_service_url": os.getenv("AUTH_SERVICE_URL", "http://localhost:8001"),
    "prediction_service_url": os.getenv("PREDICTION_SERVICE_URL", "http://localhost:8007"),
    "upload_service_url": os.getenv("UPLOAD_SERVICE_URL", "http://localhost:8002"),
    "forum_service_url": os.getenv("FORUM_SERVICE_URL", "http://localhost:8003"),
    "weather_service_url": os.getenv("WEATHER_SERVICE_URL", "http://localhost:8004"),
    "email_service_url": os.getenv("EMAIL_SERVICE_URL", "http://localhost:8005"),
    "history_service_url": os.getenv("HISTORY_SERVICE_URL", "http://localhost:8006"),
    "chat_service_url": os.getenv("CHAT_SERVICE_URL", "http://localhost:8008"),
}
