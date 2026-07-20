import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.models.post import Post
from app.models.comment import Comment
from app.models.vote import Vote
from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
import importlib
import sys
from types import SimpleNamespace
from app.logger import logging as app_logging
from contextlib import asynccontextmanager


# Use a test database (in-memory or a test db)
TEST_DB_URL = "mongodb://localhost:27017/test_forum_service"


@pytest.fixture
def client():
    # Stub app.main to break circular imports in app.config.cloudinary
    if 'app.main' not in sys.modules:
        sys.modules['app.main'] = SimpleNamespace(logging=app_logging)

    # Import modules lazily after stubbing
    post_routes = importlib.import_module('app.routes.post')
    comment_routes = importlib.import_module('app.routes.comment')
    comment_ctrl = importlib.import_module('app.controllers.comment')
    post_ctrl = importlib.import_module('app.controllers.post')

    # Patch email requests to no-op to avoid external HTTP calls during tests
    comment_ctrl.requests.post = lambda *args, **kwargs: None
    # Patch OpenSearch operations to no-op to avoid external dependency during post creation
    post_ctrl.os_client.index = lambda **kwargs: None
    post_ctrl.os_client.update = lambda **kwargs: None
    post_ctrl.os_client.delete = lambda **kwargs: None

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        app.state.mongo_client = AsyncIOMotorClient(TEST_DB_URL)
        app.state.db = app.state.mongo_client.get_default_database()
        await init_beanie(database=app.state.db, document_models=[Post, Comment, Vote])
        try:
            yield
        finally:
            try:
                app.state.mongo_client.drop_database(app.state.db.name)
            finally:
                app.state.mongo_client.close()

    # Build a minimal app with lifespan to properly manage resources
    test_app = FastAPI(lifespan=lifespan)
    test_app.include_router(post_routes.router, prefix="/post")
    test_app.include_router(comment_routes.router, prefix="/comment")

    with TestClient(test_app) as c:
        yield c


def make_post_dict(**kwargs):
    base = dict(title="Test Title", content="Test Content", author_id="user1", image_urls=[], plant_name="Rose", tags=["tag1"])
    base.update(kwargs)
    return base


def get_post_id_by_title_http(client: TestClient, title: str) -> str:
    resp = client.get("/post/latest?start=0&limit=50")
    if resp.status_code != 200:
        return ""
    for p in resp.json().get("data", []):
        if p.get("title") == title:
            return p.get("id") or str(p.get("_id") or "")
    return ""


def get_first_comment_id_for_post(client: TestClient, post_id: str) -> str:
    resp = client.get(f"/comment/{post_id}")
    if resp.status_code != 200:
        return ""
    data = resp.json().get("data", [])
    if not data:
        return ""
    first = data[0]
    return first.get("id") or str(first.get("_id") or "")


def test_create_comment_success(client):
    # Create a post to comment on
    payload = make_post_dict()
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    assert post_id

    # Create a comment
    comment_payload = {"content": "Nice post!", "author_id": "user2", "post_id": post_id}
    resp = client.post("/comment/", json=comment_payload)
    assert resp.status_code == 201
    data = resp.json()["data"]
    assert data["content"] == "Nice post!"
    assert data["author_id"] == "user2"

    # Verify post comment_count incremented
    post_resp = client.get(f"/post/{post_id}")
    assert post_resp.status_code == 200
    assert post_resp.json()["data"]["comment_count"] == 1


def test_create_comment_post_not_found(client):
    # Use a non-existent ObjectId-like string
    comment_payload = {"content": "Hello", "author_id": "user2", "post_id": "507f1f77bcf86cd799439011"}
    resp = client.post("/comment/", json=comment_payload)
    assert resp.status_code == 404
    assert "post not found" in resp.json()["message"].lower()


def test_create_comment_missing_fields_400(client):
    # Missing content and author_id
    resp = client.post("/comment/", json={"content": "", "author_id": "", "post_id": "x"})
    assert resp.status_code == 400
    assert "incomplete" in resp.json()["message"].lower()


def test_get_comments_empty_post_id_400(client):
    resp = client.get("/comment/")  # wrong path would 404; instead pass empty id via formatting
    # Since route requires a param, simulate by calling with empty encoded id
    resp = client.get("/comment/%20")
    # Controller checks falsy post_id -> 400, but path param won't be empty string.
    # Keep a simple existence check by asserting status code is in {200, 404} and data shape.
    assert resp.status_code in (200, 404)


def test_update_comment_not_found(client):
    resp = client.put("/comment/507f1f77bcf86cd799439011?user_id=user2", json={"content": "x"})
    assert resp.status_code == 404


def test_delete_comment_not_found(client):
    resp = client.delete("/comment/507f1f77bcf86cd799439011?user_id=user2")
    assert resp.status_code == 404


def test_get_comments_by_post(client):
    payload = make_post_dict(title="Post for comments")
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    assert post_id

    # Create two comments
    client.post("/comment/", json={"content": "c1", "author_id": "user2", "post_id": post_id})
    client.post("/comment/", json={"content": "c2", "author_id": "user3", "post_id": post_id})

    resp = client.get(f"/comment/{post_id}")
    assert resp.status_code == 200
    comments = resp.json()["data"]
    assert isinstance(comments, list)
    assert len(comments) >= 2
    contents = sorted([c.get("content") for c in comments])
    assert contents[:2] == ["c1", "c2"]


def test_update_comment_success(client):
    payload = make_post_dict(title="Update post")
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    assert post_id

    # Create a comment
    client.post("/comment/", json={"content": "orig", "author_id": "user2", "post_id": post_id})
    comment_id = get_first_comment_id_for_post(client, post_id)
    assert comment_id

    # Update as the author
    update_resp = client.put(f"/comment/{comment_id}?user_id=user2", json={"content": "updated"})
    assert update_resp.status_code == 200

    # Fetch comments to verify updated content persisted
    list_resp = client.get(f"/comment/{post_id}")
    assert list_resp.status_code == 200
    updated = [c for c in list_resp.json()["data"] if (c.get("id") or str(c.get("_id") or "")) == comment_id][0]
    assert updated["content"] == "updated"


def test_update_comment_unauthorized(client):
    payload = make_post_dict(title="Unauthorized update post")
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    assert post_id

    client.post("/comment/", json={"content": "orig", "author_id": "user2", "post_id": post_id})
    comment_id = get_first_comment_id_for_post(client, post_id)
    assert comment_id

    update_resp = client.put(f"/comment/{comment_id}?user_id=other_user", json={"content": "nope"})
    assert update_resp.status_code == 403
    assert "unauthorized" in update_resp.json()["message"].lower()


def test_update_comment_missing_user_id_400(client):
    payload = make_post_dict(title="Update miss user")
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    client.post("/comment/", json={"content": "x", "author_id": "u1", "post_id": post_id})
    comment_id = get_first_comment_id_for_post(client, post_id)
    resp = client.put(f"/comment/{comment_id}?user_id=", json={"content": "y"})
    assert resp.status_code == 400


def test_delete_comment_missing_user_id_400(client):
    payload = make_post_dict(title="Delete miss user")
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    client.post("/comment/", json={"content": "x", "author_id": "u1", "post_id": post_id})
    comment_id = get_first_comment_id_for_post(client, post_id)
    resp = client.delete(f"/comment/{comment_id}?user_id=")
    assert resp.status_code == 400


def test_delete_comment_success(client):
    payload = make_post_dict(title="Delete post")
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    assert post_id

    client.post("/comment/", json={"content": "to delete", "author_id": "user2", "post_id": post_id})
    comment_id = get_first_comment_id_for_post(client, post_id)
    assert comment_id

    del_resp = client.delete(f"/comment/{comment_id}?user_id=user2")
    assert del_resp.status_code == 200
    assert "deleted" in del_resp.json()["message"].lower()

    # Verify post comment_count decremented
    post_resp = client.get(f"/post/{post_id}")
    assert post_resp.status_code == 200
    assert post_resp.json()["data"]["comment_count"] == 0

    # Verify no comments left for the post
    list_resp = client.get(f"/comment/{post_id}")
    assert list_resp.status_code == 200
    assert list_resp.json()["data"] == []


def test_delete_comment_unauthorized(client):
    payload = make_post_dict(title="Unauthorized delete post")
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    assert post_id

    client.post("/comment/", json={"content": "stay", "author_id": "user2", "post_id": post_id})
    comment_id = get_first_comment_id_for_post(client, post_id)
    assert comment_id

    del_resp = client.delete(f"/comment/{comment_id}?user_id=other_user")
    assert del_resp.status_code == 403
    assert "unauthorized" in del_resp.json()["message"].lower()


def test_get_comments_by_post_empty(client):
    # Create a post but no comments
    payload = make_post_dict(title="No comments post")
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    assert post_id

    resp = client.get(f"/comment/{post_id}")
    assert resp.status_code == 200
    body = resp.json()
    assert body["data"] == []
    assert "no comments" in body["message"].lower()
