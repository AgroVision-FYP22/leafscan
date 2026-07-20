# Forum Service

A FastAPI-based backend service for a community forum platform with support for posts, comments, and voting functionality. Built with MongoDB for data persistence, OpenSearch for full-text search, and Cloudinary for image storage.

## Features

- **Posts Management**: Create, read, update, delete posts with rich content and images
- **Comments System**: Threaded comments with full CRUD operations
- **Voting System**: Upvote/downvote posts and comments with toggle functionality
- **Full-Text Search**: OpenSearch-powered search across posts (title, content, tags, plant names)
- **Image Upload**: Cloudinary integration for image storage and management
- **Email Notifications**: Automated email notifications for comment updates
- **CORS Support**: Configurable CORS for frontend integration

## Tech Stack

- **Framework**: FastAPI 0.116.1
- **Database**: MongoDB (via Motor & Beanie ODM)
- **Search Engine**: OpenSearch 3.0.0
- **Image Storage**: Cloudinary
- **Testing**: pytest with pytest-asyncio
- **Containerization**: Docker

## Prerequisites

- Python 3.11+
- MongoDB instance
- OpenSearch instance (optional for search features)
- Cloudinary account (for image uploads)
- Email service endpoint (for notifications)

## Installation

### Local Development

1. **Clone the repository**

   ```bash
   git clone https://github.com/LeafScan-G21/forum-service.git
   cd forum-service
   ```

2. **Create virtual environment**

   ```bash
   python -m venv venv

   # Windows
   venv\Scripts\activate

   # Linux/Mac
   source venv/bin/activate
   ```

3. **Install dependencies**

   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your values:

   ```bash
   cp .env.example .env
   ```

   Required environment variables:

   ```env
   MONGODB_URI=mongodb://localhost:27017
   MONGODB_DB_NAME=forum_service

   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret

   OPENSEARCH_HOST=localhost
   OPENSEARCH_PORT=9200

   EMAIL_SERVICE_URL=http://localhost:3000
   FRONTEND_URL=http://localhost:5173
   ```

5. **Run the application**

   ```bash
   # Using uvicorn directly
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

   # Or using Python module
   python -m app.main
   ```

6. **Access the API**
   - API: http://localhost:8000
   - Interactive docs: http://localhost:8000/docs
   - Alternative docs: http://localhost:8000/redoc

### Docker Deployment

1. **Build the Docker image**

   ```bash
   docker build -t forum-service:latest .
   ```

2. **Run the container**

   ```bash
   # With environment file
   docker run -p 8000:8000 --env-file .env forum-service:latest

   # With individual environment variables
   docker run -p 8000:8000 \
     -e MONGODB_URI=mongodb://host.docker.internal:27017 \
     -e MONGODB_DB_NAME=forum_service \
     -e CLOUDINARY_CLOUD_NAME=your_cloud \
     -e CLOUDINARY_API_KEY=your_key \
     -e CLOUDINARY_API_SECRET=your_secret \
     forum-service:latest
   ```

3. **Health check**
   ```bash
   curl http://localhost:8000/
   ```

## API Endpoints

### Posts

| Method | Endpoint                   | Description                     |
| ------ | -------------------------- | ------------------------------- |
| POST   | `/post/`                   | Create a new post               |
| GET    | `/post/latest`             | Get recent posts (paginated)    |
| GET    | `/post/latest/count`       | Get total posts count           |
| GET    | `/post/{post_id}`          | Get post by ID                  |
| PUT    | `/post/{post_id}`          | Update post (author only)       |
| DELETE | `/post/{post_id}`          | Delete post (author only)       |
| GET    | `/post/author/{author_id}` | Get posts by author             |
| GET    | `/post/search`             | Search posts across all fields  |
| GET    | `/post/search/count`       | Get search results count        |
| GET    | `/post/filter`             | Filter posts by tags/plant name |
| GET    | `/post/filter/count`       | Get filter results count        |
| GET    | `/post/related`            | Get related posts               |

### Comments

| Method | Endpoint                | Description                  |
| ------ | ----------------------- | ---------------------------- |
| POST   | `/comment/`             | Create a new comment         |
| GET    | `/comment/{post_id}`    | Get all comments for a post  |
| PUT    | `/comment/{comment_id}` | Update comment (author only) |
| DELETE | `/comment/{comment_id}` | Delete comment (author only) |

### Votes

| Method | Endpoint       | Description                  |
| ------ | -------------- | ---------------------------- |
| POST   | `/vote/`       | Add a vote (upvote/downvote) |
| PUT    | `/vote/toggle` | Toggle vote type             |
| DELETE | `/vote/`       | Remove a vote                |
| GET    | `/vote/check`  | Check if user has voted      |

### Upload

| Method | Endpoint        | Description                  |
| ------ | --------------- | ---------------------------- |
| POST   | `/upload/image` | Upload image to Cloudinary   |
| DELETE | `/upload/image` | Delete image from Cloudinary |

## Testing

### Run All Tests

```bash
# Run all tests
pytest

# Run with verbose output
pytest -v

# Run specific test file
pytest tests/controllers/test_posts.py

# Run integration tests only
pytest tests/integration/

# Run with coverage
pytest --cov=app --cov-report=html
```

### Test Structure

```
tests/
├── controllers/          # Unit tests for controllers
│   ├── test_posts.py
│   ├── test_comments.py
│   └── test_votes.py
├── integration/          # Integration tests (HTTP endpoints)
│   ├── test_posts_integration.py
│   ├── test_comments_integration.py
│   └── test_votes_integration.py
└── __init__.py
```

### Test Database

Integration tests use a separate test database (`test_forum_service`) that is automatically created and dropped for each test session.

## Project Structure

```
forum-service/
├── app/
│   ├── config/              # Configuration modules
│   │   ├── cloudinary.py    # Cloudinary setup
│   │   ├── mongodb.py       # MongoDB connection
│   │   └── opensearch.py    # OpenSearch client
│   ├── controllers/         # Business logic
│   │   ├── comment.py
│   │   ├── post.py
│   │   └── vote.py
│   ├── models/              # Database models (Beanie ODM)
│   │   ├── comment.py
│   │   ├── post.py
│   │   └── vote.py
│   ├── routes/              # API route definitions
│   │   ├── comment.py
│   │   ├── post.py
│   │   ├── upload.py
│   │   └── vote.py
│   ├── schemas/             # Pydantic schemas
│   │   ├── comment.py
│   │   ├── post.py
│   │   ├── upload.py
│   │   └── vote.py
│   ├── utils/               # Utility functions
│   │   └── url.py
│   ├── logger.py            # Logging configuration
│   └── main.py              # FastAPI application
├── tests/                   # Test suite
├── assets/                  # Static assets
├── .dockerignore           # Docker ignore file
├── .env.example            # Environment variables template
├── Dockerfile              # Docker configuration
├── pytest.ini              # pytest configuration
├── requirements.txt        # Python dependencies
└── README.md              # This file
```

## Development

### Code Style

The project follows PEP 8 guidelines. Run linting with:

```bash
# Install dev dependencies
pip install pylint

# Run pylint
pylint app/
```

### Adding New Features

1. Create models in `app/models/`
2. Define schemas in `app/schemas/`
3. Implement business logic in `app/controllers/`
4. Create route handlers in `app/routes/`
5. Add tests in `tests/`
6. Update this README with new endpoints

### Database Migrations

This project uses Beanie ODM which handles schema changes automatically. For major schema changes:

1. Update model definitions in `app/models/`
2. Test thoroughly in development
3. Consider data migration scripts if needed

## Production Considerations

### Security

- Set strong, unique values for all credentials
- Use HTTPS in production
- Implement rate limiting (consider adding middleware)
- Keep dependencies updated
- Use secrets management (e.g., AWS Secrets Manager, HashiCorp Vault)

### Performance

- Use connection pooling for MongoDB
- Enable OpenSearch result caching
- Implement CDN for Cloudinary images
- Consider adding Redis for session/cache management
- Monitor application performance with tools like Sentry

### Monitoring

The application includes:

- Health check endpoint at `/`
- Structured logging via `app/logger.py`
- Docker healthcheck (when using container)

Consider adding:

- Application Performance Monitoring (APM)
- Error tracking (Sentry is already in dependencies)
- Metrics collection (Prometheus/Grafana)

## Environment Variables Reference

| Variable                | Description               | Example                     |
| ----------------------- | ------------------------- | --------------------------- |
| `MONGODB_URI`           | MongoDB connection string | `mongodb://localhost:27017` |
| `MONGODB_DB_NAME`       | Database name             | `forum_service`             |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name     | `your_cloud_name`           |
| `CLOUDINARY_API_KEY`    | Cloudinary API key        | `123456789012345`           |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret     | `your_secret_key`           |
| `OPENSEARCH_HOST`       | OpenSearch host           | `localhost`                 |
| `OPENSEARCH_PORT`       | OpenSearch port           | `9200`                      |
| `EMAIL_SERVICE_URL`     | Email service endpoint    | `http://localhost:3000`     |
| `FRONTEND_URL`          | Frontend application URL  | `http://localhost:5173`     |
| `PORT`                  | Server port (optional)    | `8000`                      |

## Troubleshooting

### Common Issues

**MongoDB connection fails**

- Ensure MongoDB is running
- Check `MONGODB_URI` is correct
- Verify network connectivity

**OpenSearch errors**

- OpenSearch is optional for basic functionality
- Check `OPENSEARCH_HOST` and `OPENSEARCH_PORT`
- Ensure OpenSearch index is created on startup

**Image upload fails**

- Verify Cloudinary credentials
- Check file size limits
- Ensure proper multipart form-data encoding

**Tests fail**

- Ensure test database is accessible
- Check that MongoDB is running
- Run `pytest -v` for detailed error messages

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Pull Request Guidelines

- Write tests for new features
- Ensure all tests pass
- Update documentation
- Follow existing code style
- Add docstrings for new functions

## License

This project is part of the LeafScan-G21 organization. Please check with the organization for licensing details.

## Support

For issues and questions:

- Open an issue on GitHub
- Contact the development team

## Acknowledgments

- FastAPI for the excellent web framework
- MongoDB and Beanie ODM for database management
- OpenSearch for search capabilities
- Cloudinary for image management
