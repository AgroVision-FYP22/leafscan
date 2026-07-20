# History Service - LeafScan API

A FastAPI microservice for managing plant disease detection history records in the LeafScan application.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Service](#running-the-service)
- [API Documentation](#api-documentation)
- [Data Models](#data-models)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Contributing](#contributing)

## 🔍 Overview

The History Service is a microservice component of the LeafScan application that manages the storage and retrieval of plant disease detection history. It provides RESTful API endpoints for creating and querying historical records of plant disease predictions.

## ✨ Features

- **History Management**: Store and retrieve plant disease detection records
- **User-specific Queries**: Fetch history records filtered by user ID
- **Timestamp Tracking**: Automatic timestamp generation for each record
- **Async Database Operations**: Non-blocking database interactions using Motor
- **CORS Support**: Configured for cross-origin requests
- **Health Check Endpoint**: Monitor service availability

## 🛠 Technology Stack

- **Framework**: FastAPI 0.118.0
- **Database**: MongoDB (with Motor async driver)
- **Python**: 3.x
- **Key Libraries**:
  - Motor 3.7.1 (Async MongoDB driver)
  - Pydantic 2.11.9 (Data validation)
  - Uvicorn 0.37.0 (ASGI server)
  - Python-dotenv 1.1.1 (Environment management)

## 📦 Prerequisites

- Python 3.8 or higher
- MongoDB instance (local or cloud-based)
- pip (Python package manager)

## 🚀 Installation

1. **Clone the repository**:

   ```bash
   git clone https://github.com/LeafScan-G21/History-Service.git
   cd History-Service
   ```

2. **Create a virtual environment** (recommended):

   ```bash
   python -m venv venv

   # On Windows
   venv\Scripts\activate

   # On Linux/Mac
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

## ⚙️ Configuration

1. **Create a `.env` file** in the project root:

   ```bash
   cp .env.example .env
   ```

2. **Configure environment variables** in `.env`:

   ```env
   # MongoDB connection string
   MONGO_URL=mongodb://localhost:27017
   # Or for MongoDB Atlas:
   # MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority

   # Database name
   DB_NAME=plant_disease_db
   ```

### Environment Variables

| Variable    | Description               | Default                     |
| ----------- | ------------------------- | --------------------------- |
| `MONGO_URL` | MongoDB connection string | `mongodb://localhost:27017` |
| `DB_NAME`   | Database name             | `plant_disease_db`          |

## 🏃 Running the Service

### Development Mode

```bash
uvicorn main:app --reload --port 8001
```

### Production Mode

```bash
uvicorn main:app --host 0.0.0.0 --port 8001
```

The service will be available at:

- **API**: http://localhost:8001
- **Interactive API Docs**: http://localhost:8001/docs
- **Alternative API Docs**: http://localhost:8001/redoc

## 📚 API Documentation

### Base URL

```
http://localhost:8001
```

### Endpoints

#### 1. Health Check

Check if the service is running.

```http
GET /health
```

**Response:**

```json
{
  "status": "History service is up and running"
}
```

#### 2. Create History Record

Add a new plant disease detection record.

```http
POST /history/
Content-Type: application/json
```

**Request Body:**

```json
{
  "user_id": "user123",
  "image_url": "https://example.com/image.jpg",
  "prediction": "Healthy",
  "confidence": 0.95,
  "disease": "None",
  "description": "The plant appears healthy",
  "plant": "Tomato",
  "treatment": "Continue regular care"
}
```

**Response:** (Status: 200 OK)

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "user_id": "user123",
  "image_url": "https://example.com/image.jpg",
  "prediction": "Healthy",
  "confidence": 0.95,
  "created_at": "2025-10-18T10:30:00.000Z",
  "disease": "None",
  "description": "The plant appears healthy",
  "plant": "Tomato",
  "treatment": "Continue regular care"
}
```

#### 3. Get User History

Retrieve all history records for a specific user (sorted by most recent first).

```http
GET /history/{user_id}
```

**Path Parameters:**

- `user_id` (string, required): The user's unique identifier

**Response:** (Status: 200 OK)

```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "user_id": "user123",
    "image_url": "https://example.com/image.jpg",
    "prediction": "Healthy",
    "confidence": 0.95,
    "created_at": "2025-10-18T10:30:00.000Z",
    "disease": "None",
    "description": "The plant appears healthy",
    "plant": "Tomato",
    "treatment": "Continue regular care"
  }
]
```

### Error Responses

All endpoints may return the following error responses:

**500 Internal Server Error:**

```json
{
  "detail": "Failed to add history record"
}
```

**422 Unprocessable Entity:**

```json
{
  "detail": [
    {
      "loc": ["body", "field_name"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

## 📊 Data Models

### HistoryCreate

Fields for creating a new history record:

| Field         | Type     | Required | Description                  |
| ------------- | -------- | -------- | ---------------------------- |
| `user_id`     | string   | Yes      | User's unique identifier     |
| `image_url`   | string   | Yes      | URL of the plant image       |
| `prediction`  | string   | Yes      | Prediction result            |
| `confidence`  | float    | Yes      | Confidence score (0.0 - 1.0) |
| `created_at`  | datetime | Auto     | Timestamp of record creation |
| `disease`     | string   | No       | Name of detected disease     |
| `description` | string   | No       | Description of the condition |
| `plant`       | string   | No       | Type of plant                |
| `treatment`   | string   | No       | Recommended treatment        |

### HistoryResponse

Extends `HistoryCreate` with:

| Field | Type   | Description                                     |
| ----- | ------ | ----------------------------------------------- |
| `id`  | string | MongoDB ObjectId as string (aliased from `_id`) |

## 🧪 Testing

The project includes unit and integration tests:

```bash
# Run all tests
pytest

# Run specific test files
pytest testings/test_history_unit.py
pytest testings/test_history_integration.py

# Run with coverage
pytest --cov=. --cov-report=html
```

## 📁 Project Structure

```
History-Service/
├── routes/
│   └── history.py          # History API endpoints
├── testings/
│   ├── test_history_unit.py        # Unit tests
│   └── test_history_integration.py # Integration tests
├── database.py             # MongoDB connection setup
├── main.py                 # FastAPI application entry point
├── models.py               # Pydantic data models
├── requirements.txt        # Python dependencies
├── .env.example           # Example environment variables
├── check_user123.py       # Utility script
├── test_history_endpoint.py # Additional endpoint tests
└── README.md              # This file
```

## 🔧 CORS Configuration

The service is configured to allow requests from:

- `http://localhost:8000`
- `http://localhost:5173`
- `http://localhost:8002`

To modify CORS settings, edit the `CORSMiddleware` configuration in `main.py`.

## 🐛 Troubleshooting

### MongoDB Connection Issues

If you encounter connection errors:

1. Verify MongoDB is running:

   ```bash
   # For local MongoDB
   mongod --version
   ```

2. Check your `MONGO_URL` in `.env`
3. Ensure network access (for MongoDB Atlas, whitelist your IP)

### Import Errors

If you get import errors, ensure all dependencies are installed:

```bash
pip install -r requirements.txt
```

## 📝 API Usage Examples

### Using cURL

**Create a history record:**

```bash
curl -X POST "http://localhost:8001/history/" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "image_url": "https://example.com/image.jpg",
    "prediction": "Healthy",
    "confidence": 0.95,
    "plant": "Tomato"
  }'
```

**Get user history:**

```bash
curl -X GET "http://localhost:8001/history/user123"
```

### Using Python Requests

```python
import requests

# Create history record
response = requests.post(
    "http://localhost:8001/history/",
    json={
        "user_id": "user123",
        "image_url": "https://example.com/image.jpg",
        "prediction": "Healthy",
        "confidence": 0.95,
        "plant": "Tomato"
    }
)
print(response.json())

# Get user history
response = requests.get("http://localhost:8001/history/user123")
print(response.json())
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is part of the LeafScan application suite.

## 👥 Team

LeafScan G21 Team

## 📞 Support

For issues and questions, please open an issue in the GitHub repository.

---

**Note**: This service is designed to work as part of the LeafScan microservices architecture. Ensure all related services are properly configured for full functionality.
