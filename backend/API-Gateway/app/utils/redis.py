import redis.asyncio as aioredis
from app.config.config import configuration
from app.utils.token import get_token_from_header

from slowapi import Limiter


async def init_limiter():
    redis_url = configuration.get("redis_url", "redis://localhost:6379/0")
    redis = aioredis.from_url(redis_url, encoding="utf-8", decode_responses=True)
    limiter = Limiter(key_func=get_token_from_header)
    await limiter.init(redis)
    return limiter