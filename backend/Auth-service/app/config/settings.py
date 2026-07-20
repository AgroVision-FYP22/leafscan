from typing import Optional
from pydantic_settings import BaseSettings
from functools import lru_cache
from dotenv import load_dotenv
import os
from pathlib import Path

env_file_path = Path(".env")
if not env_file_path.exists():
    env_file_path = Path("../.env")
if not env_file_path.exists():
    env_file_path = Path("../../.env")

load_dotenv(env_file_path)


class Settings(BaseSettings):
    SUPABASE_URL: str
    SUPABASE_ANON_KEY: Optional[str] = None
    SUPABASE_JWT_SECRET: Optional[str] = None  
    SUPABASE_JWKS_URL: Optional[str] = None  
    SUPABASE_SERVICE_ROLE_KEY: str      
    INTERNAL_API_KEY: Optional[str] = None

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    settings = Settings()
    return settings