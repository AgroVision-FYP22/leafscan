# API Gateway

A high-performance API Gateway built with FastAPI that serves as a central proxy for multiple microservices. This gateway provides rate limiting, authentication, and request routing capabilities for a microservices architecture.

## Quick start

Pick one way to run locally:

- Docker Compose (recommended):

  1. Ensure Docker Desktop is running
  2. From the project root, run (PowerShell):

  ```powershell
  docker compose up --build -d
  ```

  3. Open http://localhost:8000/docs

- Python virtual environment:
  1. Create and activate venv (PowerShell)
  ```powershell
  python -m venv venv; ./venv/Scripts/Activate.ps1
  ```
  2. Install deps and start server
  ```powershell
  pip install -r requirements.txt
  uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
  ```

## Features

- Service Routing: Routes requests to appropriate microservices based on service name
- Rate Limiting: Token-based and IP-based rate limiting using Redis
- Authentication: Bearer token authentication with bypass for auth service
- CORS Support: Configurable Cross-Origin Resource Sharing
- Request Forwarding: Transparent HTTP request/response forwarding
- Error Handling: Comprehensive error handling and rate limit responses

## Supported Services

The gateway routes requests to the following microservices:

- Auth Service: User authentication and authorization
- Prediction Service: Machine learning predictions
- Upload Service: File upload handling
- Forum Service: Discussion forum functionality
- Weather Service: Weather data and forecasts
- Email Service: Email notifications and messaging
- History Service: User activity and history tracking

## Architecture

```
Client Request → API Gateway → Target Microservice
                     ↓
                Redis (Rate Limiting)
```

## Prerequisites

- Python 3.11 or higher
- Redis server (for rate limiting). It’s easy to get a Redis instance URL from the official Redis (Redis Cloud).
- Access to target microservices

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/LeafScan-G21/API-Gateway.git
cd API-Gateway
```

### 2. Create Virtual Environment

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Environment Configuration

Create a `.env` file in the root directory based on `.env.example`:

```bash
cp .env.example .env
```

Configure the environment variables in `.env`:

```env
REDIS_URL=redis://localhost:6379/0
AUTH_SERVICE_URL=http://localhost:8001
PREDICTION_SERVICE_URL=http://localhost:8007
UPLOAD_SERVICE_URL=http://localhost:8002
FORUM_SERVICE_URL=http://localhost:8003
WEATHER_SERVICE_URL=http://localhost:8004
EMAIL_SERVICE_URL=http://localhost:8005
HISTORY_SERVICE_URL=http://localhost:8006
```

Tip: You can use a managed Redis instance URL from the official Redis (Redis Cloud) as your REDIS_URL.

## Usage

### Start the API Gateway

```bash
# Development mode
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Production mode
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

The API Gateway will be available at `http://localhost:8000`

### API Endpoints

#### Gateway Proxy

```
Method: GET, POST, PUT, DELETE
URL: /{service_name}/{path}
Headers: Authorization: Bearer <token> (required for non-auth services)
Rate Limit: 6 requests per minute per token #can be configured
```

#### Rate Limit Test Endpoint

```
GET /limit
Rate Limit: 5 requests per minute per token
```

## Rate Limiting

The gateway implements sophisticated rate limiting:

- Auth Service: IP-based rate limiting (no token required)
- Other Services: Token-based rate limiting (6 requests/minute per token)
- Fallback: IP-based limiting when token is unavailable
- Storage: Redis for distributed rate limiting

## Authentication

- Bearer Token: Include `Authorization: Bearer <token>` header
- Auth Service Bypass: Authentication requests don't require tokens
- Token Extraction: Automatic token parsing from Authorization header

## Error Responses

```json
// Rate limit exceeded
{
  "message": "Rate limit exceeded"
}

// Unauthorized access
{
  "detail": "Unauthorized"
}

// Service not found
{
  "detail": "Service not found"
}
```

## Development

### Project Structure

```
API-Gateway/
├── app/
│   ├── main.py              # FastAPI application and routing logic
│   ├── config/
│   │   ├── __init__.py
│   │   └── config.py        # Configuration management
│   └── utils/
│       ├── __init__.py
│       ├── redis.py         # Redis utilities
│       └── token.py         # Token handling utilities
├── venv/                    # Virtual environment
├── requirements.txt         # Python dependencies
├── .env.example            # Environment variables template
├── .env                    # Environment variables (create this)
└── README.md
```

### Key Dependencies

- FastAPI: Modern web framework for building APIs
- httpx: Async HTTP client for service communication
- slowapi: Rate limiting middleware
- redis: Redis client for rate limiting storage
- python-dotenv: Environment variable management

## Configuration

### Environment Variables

| Variable               | Description                | Default                  |
| ---------------------- | -------------------------- | ------------------------ |
| REDIS_URL              | Redis connection URL       | redis://localhost:6379/0 |
| AUTH_SERVICE_URL       | Authentication service URL | http://localhost:8001    |
| PREDICTION_SERVICE_URL | Prediction service URL     | http://localhost:8007    |
| UPLOAD_SERVICE_URL     | Upload service URL         | http://localhost:8002    |
| FORUM_SERVICE_URL      | Forum service URL          | http://localhost:8003    |
| WEATHER_SERVICE_URL    | Weather service URL        | http://localhost:8004    |
| EMAIL_SERVICE_URL      | Email service URL          | http://localhost:8005    |
| HISTORY_SERVICE_URL    | History service URL        | http://localhost:8006    |

### CORS Configuration

The gateway is configured to allow requests from `http://localhost:5173` (typical Vite development server). Modify the CORS settings in `app/main.py` as needed.

## Deployment

### Docker Deployment (Optional)

Create a `Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Docker Compose (recommended for local development)

A `docker-compose.yml` is included to run the API Gateway together with a Redis instance used for rate limiting.

Build and run using Docker Compose (PowerShell):

```powershell
# Build images and start services
docker compose up --build -d

# View logs (gateway service)
docker compose logs -f gateway

# Stop and remove containers
docker compose down
```

Notes:

- The compose file maps the Redis service to `redis:6379` inside the Docker network. The gateway service receives `REDIS_URL=redis://redis:6379/0` by default.
- The compose file uses `host.docker.internal` for backend microservice URLs so services running on your host machine (e.g., auth service on localhost:8001) are reachable from containers on Windows and macOS. If you're running the microservices inside Docker as well, replace these with the appropriate service names or network addresses.

#### Optional: hot reload in Docker

To enable code auto-reload inside the container during development, create a `docker-compose.override.yml` next to `docker-compose.yml`:

```yaml
services:
  gateway:
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
    volumes:
      - ./:/app:rw
```

Docker Compose will pick this file automatically. Then run:

```powershell
docker compose up --build
```

When files change on the host, Uvicorn will reload inside the container.

### Production Considerations

- Use a production WSGI server like Gunicorn with Uvicorn workers
- Configure proper logging
- Set up health checks
- Use environment-specific configuration
- Implement proper secret management
- Set up monitoring and metrics

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is part of the LeafScan application suite. Please refer to the main repository for licensing information.

## Support

For support and questions, please open an issue in the GitHub repository or contact the development team.

## Troubleshooting

- Redis connection errors (ECONNREFUSED):

  - If running via Docker Compose, ensure the `redis` service is up: `docker compose ps`
  - If running locally with venv, verify `REDIS_URL` points to a reachable Redis instance (e.g., `redis://localhost:6379/0` or a Redis Cloud URL).

- Cannot reach microservices from container:

  - On Windows/macOS, `host.docker.internal` resolves to the host. Ensure those services are actually running on the host (e.g., `http://localhost:8001`).
  - If those services run in other containers, use their compose service names or container network aliases instead of `host.docker.internal`.

- CORS blocked in browser:

  - Update the allowed origins list in `app/main.py` under `CORSMiddleware` to include your frontend URL(s).

- 401 Unauthorized from gateway routes:

  - Include `Authorization: Bearer <token>` for non-auth services.
  - `/auth/*` routes are allowed without a token by design.

- 429 Rate limit exceeded:

  - Limits are configured in `app/main.py` via the `@limiter.limit(...)` decorators and Redis-backed storage. Reduce request rate or adjust limits for development.

- Verify the API is up:
  - Open http://localhost:8000/docs for interactive docs.
  - Call `GET http://localhost:8000/limit` to test the rate-limited endpoint.
