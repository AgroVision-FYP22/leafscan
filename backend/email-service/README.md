# Email Service (LeafScan)

A small FastAPI microservice that sends notification emails for comments and prediction results. Includes unit and integration tests, Jinja2 templates for emails, and Docker deployment instructions.

This repository contains:

- `app/` - application source (FastAPI app, controllers, services, utils)
- `templates/` - Jinja2 email templates
- `tests/` - unit and integration tests (pytest)
- `Dockerfile` - production Dockerfile for Debian-based images
- `DOCKER_DEPLOY.md` - step-by-step Docker and GCP deployment guide
- `pytest.ini` - pytest configuration (produces `report.html`)

## Quick start (local)

1. Create a Python virtual environment and activate it (recommended):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies:

```powershell
pip install -r requirements.txt
```

3. Create a `.env` file using `.env.example` as a template and fill the values (do NOT commit secrets):

```powershell
copy .env.example .env
# edit .env
```

4. Run locally:

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

Visit http://localhost:8000/health to confirm the service is up.

## Running tests

- Run all tests and generate `report.html` (pytest-html) as configured in `pytest.ini`:

```powershell
python -m pytest -v
```

The HTML report is written to `report.html`.

## Docker

See `DOCKER_DEPLOY.md` for full instructions. Quick build and run:

```powershell
docker build -t email-service:latest .
docker run -d -p 8000:8000 --name email-service -e MAIL_USERNAME=... -e MAIL_PASSWORD=... -e MAIL_FROM=... -e MAIL_PORT=587 -e MAIL_SERVER=smtp.gmail.com -e AUTH_SERVICE_URL=http://localhost:8020 email-service:latest
```

## Endpoints

- `GET /health` - health check
- `POST /send/comment-update` - send comment email. Body conforms to `CommentEmailSchema`.
- `POST /send/prediction-update` - send prediction result email. Body conforms to `PredictionEmailSchema`.

Schemas are defined in `app/schema/emails.py` and `app/schema/data.py`.

## Environment variables

Required:

- `MAIL_USERNAME` - SMTP username
- `MAIL_PASSWORD` - SMTP password (use app password if using Gmail)
- `MAIL_FROM` - From address for emails
- `MAIL_PORT` - SMTP port (e.g., 587)
- `MAIL_SERVER` - SMTP server address
- `AUTH_SERVICE_URL` - URL of your user/auth service

Optional:

- `MAIL_STARTTLS`, `MAIL_SSL` - TLS/SSL options used by fastapi-mail

## Security

- Do not commit `.env` or credentials to source control.
- Use secret management in production (GCP Secret Manager, etc.).
- The Docker image runs as a non-root user (`appuser`).

## CI / Coverage

- Add `pytest-cov` in CI to enforce coverage thresholds.
- Use `pytest -q` in CI and publish `report.html` as build artifact.

## Troubleshooting

- If email sending fails, check SMTP credentials and allow less secure apps or use app-specific password for Gmail.
- For local SMTP testing, consider MailHog (see `DOCKER_DEPLOY.md`).

---
