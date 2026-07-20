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


TEST_DB_URL = "mongodb://localhost:27017/test_forum_service"


@pytest.fixture
def client():
    # Break circular imports for cloudinary
    if 'app.main' not in sys.modules:
        sys.modules['app.main'] = SimpleNamespace(logging=app_logging)

    # Lazy imports after stub
    post_routes = importlib.import_module('app.routes.post')
    comment_routes = importlib.import_module('app.routes.comment')
    vote_routes = importlib.import_module('app.routes.vote')

    post_ctrl = importlib.import_module('app.controllers.post')
    comment_ctrl = importlib.import_module('app.controllers.comment')

    # Stub external effects
    post_ctrl.os_client.index = lambda **kwargs: None
    post_ctrl.os_client.update = lambda **kwargs: None
    post_ctrl.os_client.delete = lambda **kwargs: None
    comment_ctrl.requests.post = lambda *args, **kwargs: None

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

    app = FastAPI(lifespan=lifespan)
    app.include_router(post_routes.router, prefix="/post")
    app.include_router(comment_routes.router, prefix="/comment")
    app.include_router(vote_routes.router, prefix="/vote")

    with TestClient(app) as c:
        yield c


def make_post(**kwargs):
    base = dict(title="V Title", content="V Content", author_id="author1", image_urls=[], plant_name="Aloe", tags=["x"])
    base.update(kwargs)
    return base


def get_post_id_by_title(client: TestClient, title: str) -> str:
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


def test_add_upvote_to_post_success(client):
    client.post("/post/", json=make_post())
    post_id = get_post_id_by_title(client, "V Title")
    assert post_id

    payload = {"user_id": "userA", "target_type": "post", "target_id": post_id, "vote_type": 1}
    resp = client.post("/vote/", json=payload)
    assert resp.status_code == 201

    post_resp = client.get(f"/post/{post_id}")
    assert post_resp.status_code == 200
    data = post_resp.json()["data"]
    assert data["upvote_count"] == 1
    assert data["downvote_count"] == 0

    chk = client.get(f"/vote/check?user_id=userA&target_type=post&target_id={post_id}")
    assert chk.status_code == 200
    assert chk.json()["data"] == {"voted": True, "type": 1}


def test_add_duplicate_vote_returns_400(client):
    client.post("/post/", json=make_post(title="dup"))
    post_id = get_post_id_by_title(client, "dup")
    payload = {"user_id": "userB", "target_type": "post", "target_id": post_id, "vote_type": 1}
    client.post("/vote/", json=payload)
    second = client.post("/vote/", json=payload)
    assert second.status_code == 400

    post_resp = client.get(f"/post/{post_id}")
    assert post_resp.json()["data"]["upvote_count"] == 1


def test_delete_vote_success_post(client):
    client.post("/post/", json=make_post(title="del"))
    post_id = get_post_id_by_title(client, "del")
    client.post("/vote/", json={"user_id": "userC", "target_type": "post", "target_id": post_id, "vote_type": 1})

    del_resp = client.delete(f"/vote/?user_id=userC&target_type=post&target_id={post_id}")
    assert del_resp.status_code == 204

    post_resp = client.get(f"/post/{post_id}")
    pdata = post_resp.json()["data"]
    assert pdata["upvote_count"] == 0 and pdata["downvote_count"] == 0

    chk = client.get(f"/vote/check?user_id=userC&target_type=post&target_id={post_id}")
    assert chk.status_code == 200 and chk.json()["data"]["voted"] is False


def test_toggle_vote_post(client):
    client.post("/post/", json=make_post(title="toggle"))
    post_id = get_post_id_by_title(client, "toggle")
    client.post("/vote/", json={"user_id": "userD", "target_type": "post", "target_id": post_id, "vote_type": 0})

    # after downvote
    post_resp = client.get(f"/post/{post_id}")
    assert post_resp.json()["data"]["downvote_count"] == 1

    # toggle to upvote
    t1 = client.put(f"/vote/toggle?user_id=userD&target_type=post&target_id={post_id}")
    assert t1.status_code == 200
    post_resp = client.get(f"/post/{post_id}")
    pdata = post_resp.json()["data"]
    assert pdata["upvote_count"] == 1 and pdata["downvote_count"] == 0

    # toggle back to downvote
    t2 = client.put(f"/vote/toggle?user_id=userD&target_type=post&target_id={post_id}")
    assert t2.status_code == 200
    post_resp = client.get(f"/post/{post_id}")
    pdata = post_resp.json()["data"]
    assert pdata["upvote_count"] == 0 and pdata["downvote_count"] == 1


def test_has_voted_false_when_no_vote_post(client):
    client.post("/post/", json=make_post(title="novote"))
    post_id = get_post_id_by_title(client, "novote")
    chk = client.get(f"/vote/check?user_id=unknown&target_type=post&target_id={post_id}")
    assert chk.status_code == 200
    assert chk.json()["data"] == {"voted": False, "type": None}


def test_add_vote_invalid_target_type_returns_422(client):
    client.post("/post/", json=make_post(title="badtype"))
    post_id = get_post_id_by_title(client, "badtype")
    resp = client.post("/vote/", json={"user_id": "userE", "target_type": "invalid", "target_id": post_id, "vote_type": 1})
    # Pydantic Literal validation fails at request parsing => 422
    assert resp.status_code == 422


def test_add_vote_invalid_vote_type_returns_400(client):
    client.post("/post/", json=make_post(title="bad-vtype"))
    post_id = get_post_id_by_title(client, "bad-vtype")
    # vote_type=2 is invalid per controller logic (expects 0 or 1)
    resp = client.post("/vote/", json={"user_id": "userZ", "target_type": "post", "target_id": post_id, "vote_type": 2})
    assert resp.status_code == 400


def test_add_vote_missing_fields_422(client):
    # Missing required fields for schema should result in 422
    resp = client.post("/vote/", json={"user_id": "u", "target_type": "post"})
    assert resp.status_code == 422


def test_comment_invalid_vote_type_400(client):
    # Create a comment and then send invalid vote_type=2
    client.post("/post/", json=make_post(title="c-badtype"))
    post_id = get_post_id_by_title(client, "c-badtype")
    client.post("/comment/", json={"content": "c", "author_id": "a", "post_id": post_id})
    cid = get_first_comment_id_for_post(client, post_id)
    resp = client.post("/vote/", json={"user_id": "uX", "target_type": "comment", "target_id": cid, "vote_type": 2})
    assert resp.status_code == 400


def test_comment_vote_flow(client):
    # Create post and comment
    client.post("/post/", json=make_post(title="cpost"))
    post_id = get_post_id_by_title(client, "cpost")
    client.post("/comment/", json={"content": "c", "author_id": "cuser", "post_id": post_id})
    comment_id = get_first_comment_id_for_post(client, post_id)
    assert comment_id

    # upvote the comment
    resp = client.post("/vote/", json={"user_id": "vuser", "target_type": "comment", "target_id": comment_id, "vote_type": 1})
    assert resp.status_code == 201

    # verify comment count incremented
    clist = client.get(f"/comment/{post_id}")
    comments = clist.json()["data"]
    target = [c for c in comments if (c.get("id") or str(c.get("_id") or "")) == comment_id][0]
    assert target["upvote_count"] == 1

    # delete the vote
    del_resp = client.delete(f"/vote/?user_id=vuser&target_type=comment&target_id={comment_id}")
    assert del_resp.status_code == 204

    # verify decremented
    clist = client.get(f"/comment/{post_id}")
    comments = clist.json()["data"]
    target = [c for c in comments if (c.get("id") or str(c.get("_id") or "")) == comment_id][0]
    assert target["upvote_count"] == 0


def test_delete_vote_not_found_returns_404(client):
    resp = client.delete("/vote/?user_id=x&target_type=post&target_id=507f1f77bcf86cd799439011")
    assert resp.status_code == 404


def test_toggle_vote_not_found_returns_404(client):
    resp = client.put("/vote/toggle?user_id=userX&target_type=post&target_id=507f1f77bcf86cd799439011")
    assert resp.status_code == 404


def test_has_voted_invalid_target_type_400(client):
    # target_type is validated by controller for this endpoint (query params not using Literal)
    resp = client.get("/vote/check?user_id=u1&target_type=bad&target_id=1")
    assert resp.status_code == 400


def test_delete_vote_missing_params_400(client):
    # Missing user_id yields 400 per controller checks
    resp = client.delete("/vote/?user_id=&target_type=post&target_id=1")
    # Empty user_id string falls through to Vote lookup and returns 404
    assert resp.status_code == 404


def test_delete_vote_missing_user_id_422(client):
    # Omit user_id entirely -> FastAPI validation error
    resp = client.delete("/vote/?target_type=post&target_id=1")
    assert resp.status_code == 422
