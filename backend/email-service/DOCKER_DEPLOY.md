# Email Service - Docker Deployment Guide

## Quick Start

### Build the Docker Image

```bash
docker build -t email-service:latest .
```

### Run Locally

```bash
docker run -d \
  --name email-service \
  -p 8000:8000 \
  -e MAIL_USERNAME=your-email@gmail.com \
  -e MAIL_PASSWORD=your-app-password \
  -e MAIL_FROM=your-email@gmail.com \
  -e MAIL_PORT=587 \
  -e MAIL_SERVER=smtp.gmail.com \
  -e AUTH_SERVICE_URL=http://your-auth-service:8020 \
  email-service:latest
```

### Test the Service

```bash
# Health check
curl http://localhost:8000/health

# View logs
docker logs -f email-service
```

## GCP Deployment (Cloud Run / Compute Engine)

### 1. Build and Push to Google Container Registry

```bash
# Set your GCP project ID
export PROJECT_ID=your-gcp-project-id

# Build for GCP
docker build -t gcr.io/$PROJECT_ID/email-service:latest .

# Authenticate with GCP
gcloud auth configure-docker

# Push to GCR
docker push gcr.io/$PROJECT_ID/email-service:latest
```

### 2. Deploy to Cloud Run

```bash
gcloud run deploy email-service \
  --image gcr.io/$PROJECT_ID/email-service:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8000 \
  --set-env-vars "MAIL_USERNAME=your-email@gmail.com,MAIL_PASSWORD=your-app-password,MAIL_FROM=your-email@gmail.com,MAIL_PORT=587,MAIL_SERVER=smtp.gmail.com,AUTH_SERVICE_URL=http://your-auth-service:8020"
```

### 3. Deploy to Compute Engine (Debian VM)

```bash
# SSH into your Debian VM
gcloud compute ssh your-vm-name --zone=us-central1-a

# Install Docker (if not already installed)
sudo apt-get update
sudo apt-get install -y docker.io
sudo systemctl start docker
sudo systemctl enable docker

# Authenticate and pull image
gcloud auth configure-docker
docker pull gcr.io/$PROJECT_ID/email-service:latest

# Run the container
docker run -d \
  --name email-service \
  --restart unless-stopped \
  -p 8000:8000 \
  -e MAIL_USERNAME=your-email@gmail.com \
  -e MAIL_PASSWORD=your-app-password \
  -e MAIL_FROM=your-email@gmail.com \
  -e MAIL_PORT=587 \
  -e MAIL_SERVER=smtp.gmail.com \
  -e AUTH_SERVICE_URL=http://your-auth-service:8020 \
  gcr.io/$PROJECT_ID/email-service:latest
```

## Environment Variables

Required environment variables:

- `MAIL_USERNAME` - Email account username
- `MAIL_PASSWORD` - Email account password (use app-specific password)
- `MAIL_FROM` - Sender email address
- `MAIL_PORT` - SMTP port (usually 587 for TLS)
- `MAIL_SERVER` - SMTP server address
- `AUTH_SERVICE_URL` - URL of the authentication service

## Health Check

The service includes a built-in health check endpoint:

```bash
GET http://your-service:8000/health
```

Response:

```json
{
  "message": "Service is up and running",
  "data": null,
  "error": null
}
```

## Security Notes

1. **Never commit .env files** with real credentials
2. Use **secret management** (GCP Secret Manager) for production
3. The container runs as **non-root user** (appuser, UID 1000)
4. Consider using **VPC** and firewall rules to restrict access
5. Enable **Cloud Armor** for DDoS protection on Cloud Run

## Troubleshooting

### View container logs

```bash
docker logs email-service
```

### Access container shell

```bash
docker exec -it email-service /bin/bash
```

### Check resource usage

```bash
docker stats email-service
```

### Remove and rebuild

```bash
docker stop email-service
docker rm email-service
docker rmi email-service:latest
docker build -t email-service:latest .
```
