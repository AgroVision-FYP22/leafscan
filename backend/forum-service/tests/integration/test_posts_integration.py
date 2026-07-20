import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.models.post import Post
from app.models.comment import Comment
from app.models.vote import Vote
from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
import importlib
import sys
from types import SimpleNamespace
from app.logger import logging as app_logging
from contextlib import asynccontextmanager

# Use a test database (in-memory or a test db)
TEST_DB_URL = "mongodb://localhost:27017/test_forum_service"

# No global DB init; initialize within the app's startup event to share the same loop as TestClient

@pytest.fixture
def client():
    # Stub app.main to break circular imports in app.config.cloudinary
    if 'app.main' not in sys.modules:
        sys.modules['app.main'] = SimpleNamespace(logging=app_logging)

    # Import modules lazily after stubbing
    post_routes = importlib.import_module('app.routes.post')
    post_ctrl = importlib.import_module('app.controllers.post')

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

    # Patch OpenSearch operations to no-op to avoid external dependency
    post_ctrl.os_client.index = lambda **kwargs: None
    post_ctrl.os_client.update = lambda **kwargs: None
    post_ctrl.os_client.delete = lambda **kwargs: None
    post_ctrl.os_client.search = lambda **kwargs: {"hits": {"hits": []}}

    with TestClient(test_app) as c:
        yield c

# Rely on per-test DB instance; database is dropped on app shutdown. No per-test cleanup required here.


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

def test_create_post_success(client):
    payload = make_post_dict()
    resp = client.post("/post/", json=payload)
    assert resp.status_code == 201
    data = resp.json()["data"]
    assert data["title"] == payload["title"]
    assert data["content"] == payload["content"]
    assert data["author_id"] == payload["author_id"]


def test_create_post_missing_fields(client):
    payload = make_post_dict(title="", content="", author_id="", plant_name="")
    resp = client.post("/post/", json=payload)
    assert resp.status_code == 400
    assert "incomplete" in resp.json()["message"]


def test_get_post_by_id(client):
    payload = make_post_dict()
    resp = client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    get_resp = client.get(f"/post/{post_id}")
    assert get_resp.status_code == 200
    data = get_resp.json()["data"]
    returned_id = data.get("id") or (str(data.get("_id")) if data.get("_id") else "")
    assert returned_id == post_id


def test_get_post_by_id_not_found(client):
    resp = client.get("/post/507f1f77bcf86cd799439011")
    assert resp.status_code == 404
    assert "not found" in resp.json()["message"].lower()


def test_update_post_success(client):
    payload = make_post_dict()
    resp = client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    update_payload = make_post_dict(title="Updated Title", content="Updated Content")
    update_resp = client.put(f"/post/{post_id}?user_id={payload['author_id']}", json=update_payload)
    assert update_resp.status_code == 200
    assert update_resp.json()["data"]["title"] == "Updated Title"
    assert update_resp.json()["data"]["content"] == "Updated Content"


def test_update_post_unauthorized(client):
    payload = make_post_dict()
    resp = client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    update_payload = make_post_dict(title="Updated Title")
    update_resp = client.put(f"/post/{post_id}?user_id=other_user", json=update_payload)
    assert update_resp.status_code == 403
    assert "unauthorized" in update_resp.json()["message"].lower()


def test_list_recent_posts(client):
    # Create several posts
    for i in range(3):
        client.post("/post/", json=make_post_dict(title=f"Title {i}", content=f"Content {i}"))
    resp = client.get("/post/latest?start=0&limit=10")
    assert resp.status_code == 200
    posts = resp.json()["data"]
    assert len(posts) >= 3
    titles = [p["title"] for p in posts]
    assert any("Title 0" in t for t in titles)


def test_delete_post_success(client):
    payload = make_post_dict()
    resp = client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    del_resp = client.delete(f"/post/{post_id}?user_id={payload['author_id']}")
    assert del_resp.status_code == 200
    assert "deleted" in del_resp.json()["message"].lower()
    # Confirm post is gone
    get_resp = client.get(f"/post/{post_id}")
    assert get_resp.status_code == 404


def test_delete_post_unauthorized(client):
    payload = make_post_dict()
    resp = client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    del_resp = client.delete(f"/post/{post_id}?user_id=other_user")
    assert del_resp.status_code == 403
    assert "unauthorized" in del_resp.json()["message"].lower()


def test_get_recent_posts_empty(client):
    resp = client.get("/post/latest?start=0&limit=10")
    assert resp.status_code == 200
    body = resp.json()
    assert body["data"] == []
    assert "no posts found" in body["message"].lower()


def test_get_recent_posts_count_empty(client):
    resp = client.get("/post/latest/count")
    assert resp.status_code == 200
    assert resp.json()["data"] == 0


def test_get_posts_by_author_empty(client):
    resp = client.get("/post/author/unknown")
    assert resp.status_code == 200
    assert resp.json()["data"] == []


def test_update_post_not_found(client):
    payload = make_post_dict()
    client.post("/post/", json=payload)
    bogus = "507f1f77bcf86cd799439011"
    update_payload = make_post_dict(title="Updated Title")
    resp = client.put(f"/post/{bogus}?user_id={payload['author_id']}", json=update_payload)
    assert resp.status_code == 404


def test_delete_post_missing_user_id_400(client):
    payload = make_post_dict()
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    resp = client.delete(f"/post/{post_id}?user_id=")
    assert resp.status_code == 400


def test_filter_and_search_missing_query_400(client):
    r1 = client.get("/post/filter?query=&start=0&limit=10")
    assert r1.status_code == 400
    r2 = client.get("/post/search?query=&start=0&limit=10")
    assert r2.status_code == 400


def test_filter_count_zero_when_no_hits(client):
    resp = client.get("/post/filter/count?query=something")
    assert resp.status_code == 200
    assert resp.json()["data"] == 0


def test_update_post_missing_user_id_400(client):
    payload = make_post_dict(title="update-miss-user")
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""
    update_payload = make_post_dict(title="Updated")
    resp = client.put(f"/post/{post_id}?user_id=", json=update_payload)
    assert resp.status_code == 400


def test_delete_post_not_found_404(client):
    resp = client.delete("/post/507f1f77bcf86cd799439011?user_id=u1")
    assert resp.status_code == 404


def test_get_recent_posts_count_non_empty(client):
    for i in range(3):
        client.post("/post/", json=make_post_dict(title=f"cnt{i}"))
    resp = client.get("/post/latest/count")
    assert resp.status_code == 200
    assert resp.json()["data"] >= 3


def test_get_posts_by_author_non_empty(client):
    # create for a1 and a2
    client.post("/post/", json=make_post_dict(title="a1-1", author_id="a1"))
    client.post("/post/", json=make_post_dict(title="a1-2", author_id="a1"))
    client.post("/post/", json=make_post_dict(title="a2-1", author_id="a2"))
    resp = client.get("/post/author/a1")
    assert resp.status_code == 200
    titles = [p["title"] for p in resp.json()["data"]]
    assert set(["a1-1", "a1-2"]).issubset(set(titles))
    assert "a2-1" not in titles


def test_search_posts_with_hits(client):
    # create a post, then simulate OS returning it
    payload = make_post_dict(title="os-hit")
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""

    import importlib as _il
    post_ctrl = _il.import_module('app.controllers.post')
    orig_search = post_ctrl.os_client.search
    try:
        post_ctrl.os_client.search = lambda **kwargs: {"hits": {"hits": [{"_id": post_id}]}}
        resp = client.get("/post/search?query=os&start=0&limit=10")
        assert resp.status_code == 200
        ids = [(d.get("id") or str(d.get("_id") or "")) for d in resp.json()["data"]]
        assert post_id in ids
    finally:
        post_ctrl.os_client.search = orig_search


def test_filter_posts_with_hits_and_count(client):
    payload = make_post_dict(title="filter-hit", tags=["tagX"], plant_name="Fern")
    client.post("/post/", json=payload)
    post_id = get_post_id_by_title_http(client, payload["title"]) or ""

    import importlib as _il
    post_ctrl = _il.import_module('app.controllers.post')
    orig_search = post_ctrl.os_client.search
    try:
        post_ctrl.os_client.search = lambda **kwargs: {"hits": {"hits": [{"_id": post_id}]}}
        # list
        r1 = client.get("/post/filter?query=tagX&start=0&limit=10")
        assert r1.status_code == 200
        ids = [(d.get("id") or str(d.get("_id") or "")) for d in r1.json()["data"]]
        assert post_id in ids
        # count
        r2 = client.get("/post/filter/count?query=tagX")
        assert r2.status_code == 200
        assert r2.json()["data"] == 1
    finally:
        post_ctrl.os_client.search = orig_search

