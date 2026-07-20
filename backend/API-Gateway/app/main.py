from fastapi import FastAPI, Request, HTTPException, Response
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import httpx
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from slowapi import Limiter
from app.config.config import configuration
from app.utils.token import get_token_from_header, get_ip_from_request as get_ip

SERVICES = {
    'auth': configuration.get("auth_service_url"),
    'prediction': configuration.get("prediction_service_url"),
    'upload': configuration.get("upload_service_url"),
    'forum': configuration.get("forum_service_url"),
    'weather': configuration.get("weather_service_url"),
    'email': configuration.get("email_service_url"),
    'history': configuration.get("history_service_url"),
    'ask': configuration.get("chat_service_url"),
}

app = FastAPI(title="API Gateway")
app.add_middleware(SlowAPIMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://leafscan-21.netlify.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

redis_url = configuration.get("redis_url", "redis://localhost:6379/0")
limiter = Limiter(key_func=get_token_from_header, storage_uri=redis_url)
app.state.limiter = limiter

@app.exception_handler(RateLimitExceeded)
async def ratelimit_error(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"message": "Rate limit exceeded"},
    )


def gateway_rate_limit_key(request: Request) -> str:
    service = request.path_params.get("service_name")
    if service == "auth":
        return get_ip(request)
    token = get_token_from_header(request)
    return token 

@app.head("/")
async def health_check():
    return Response(content="OK", media_type="text/plain")

@app.get("/health")
async def health_check_json():
    return {"status": "OK"}

 
@app.get("/limit")
@limiter.limit(key_func=get_token_from_header,limit_value="5/minute")   
async def limited_endpoint(request: Request):
    return {"message": "This endpoint is rate limited to 5 requests per minute."}

 
@app.api_route("/{service_name}/{path:path}", methods=["GET","POST","PUT","DELETE"])
@limiter.limit(key_func=gateway_rate_limit_key,limit_value="100/minute")   
async def gateway_proxy(service_name: str, path: str, request: Request):
    token = get_token_from_header(request)

    
    allowed_services_no_auth = ["auth", "upload","prediction"]
    if not token and service_name not in allowed_services_no_auth:
        raise HTTPException(status_code=401, detail="Unauthorized")

    if service_name not in SERVICES:
        raise HTTPException(status_code=404, detail="Service not found")

    target_url = f"{SERVICES[service_name]}/{path}"
 
    hop_by_hop = {
        "host", "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
        "te", "trailers", "transfer-encoding", "upgrade"
    }
    forward_headers = {
        k.decode(): v.decode()
        for k, v in request.headers.raw
        if k.decode().lower() not in hop_by_hop
    }

 
    timeout = httpx.Timeout(60.0, connect=10.0)
    body_bytes = await request.body()
    async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
        response = await client.request(
            request.method,
            target_url,
            headers=forward_headers,
            params=request.query_params,
            content=body_bytes
        )
    
    response_headers = {k: v for k, v in response.headers.items() if k.lower() not in hop_by_hop}
    return Response(
        content=response.content,
        status_code=response.status_code,
        headers=response_headers,
    )
