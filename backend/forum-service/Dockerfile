# syntax=docker/dockerfile:1.7

# Multi-stage build for smaller runtime image
FROM python:3.11-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=on \
    PIP_NO_CACHE_DIR=off \
    PIP_ROOT_USER_ACTION=ignore

# Install system deps (build-essential for any wheels, curl for healthcheck/network)
RUN apt-get update && apt-get install -y --no-install-recommends \
        build-essential \
        curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies separately to leverage Docker layer caching
COPY requirements.txt ./
RUN pip install --upgrade pip setuptools wheel && \
    pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY app ./app
COPY assets ./assets
COPY pytest.ini ./pytest.ini

# Create a non-root user to run the app
RUN useradd -m -u 10001 appuser
USER appuser

# Expose the port
EXPOSE 8000

# Environment variables (can be overridden at runtime)
ENV PORT=8000 \
    WEB_CONCURRENCY=1

# Optional healthcheck hitting root endpoint
HEALTHCHECK --interval=30s --timeout=3s --start-period=20s --retries=3 \
  CMD curl -fsS http://127.0.0.1:${PORT}/ || exit 1

# Start the server
# Using uvicorn to serve FastAPI app defined in app/main.py as `app`
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
