import pytest
from fastapi import Response, status
from unittest.mock import Mock, AsyncMock
import importlib
import sys
from types import SimpleNamespace
from app.schemas.post import PostCreateSchema
from app.logger import logging as app_logging


def _import_post_ctrl():
    # Stub app.main to provide logging to break circular imports when cloudinary imports it
    if 'app.main' not in sys.modules:
        sys.modules['app.main'] = SimpleNamespace(logging=app_logging)
    return importlib.import_module('app.controllers.post')

# create_post

@pytest.mark.asyncio
async def test_create_post_success(mocker):
	response = Response()
	pc = _import_post_ctrl()

	# Fake Post instance
	new_post_obj = Mock()
	new_post_obj.id = "p1"
	new_post_obj.title = "T"
	new_post_obj.content = "C"
	new_post_obj.plant_name = "Rose"
	new_post_obj.tags = ["a", "b"]
	new_post_obj.insert = AsyncMock()

	FakePostClass = mocker.Mock(return_value=new_post_obj)
	mocker.patch("app.controllers.post.Post", new=FakePostClass)
	mocker.patch("app.controllers.post.os_client.index", return_value=None)

	payload = PostCreateSchema(title="T", content="C", author_id="u1", image_urls=[], plant_name="Rose", tags=["a","b"]) 
	result = await pc.create_post(payload, response)

	assert response.status_code == status.HTTP_201_CREATED
	assert result["message"] == "Post created successfully"
	new_post_obj.insert.assert_awaited()


@pytest.mark.asyncio
async def test_create_post_missing_body_none():
	response = Response()
	pc = _import_post_ctrl()
	result = await pc.create_post(None, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Post data is required"


@pytest.mark.asyncio
async def test_create_post_incomplete_fields():
	response = Response()
	pc = _import_post_ctrl()
	 
	payload = PostCreateSchema(title="", content="", author_id="", plant_name="", image_urls=[], tags=[])
	result = await pc.create_post(payload, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Post data is incomplete"


@pytest.mark.asyncio
async def test_create_post_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post", side_effect=Exception("boom"))
	payload = PostCreateSchema(title="T", content="C", author_id="u1", plant_name="Rose", image_urls=[], tags=[])
	result = await pc.create_post(payload, response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to create post"
	assert "boom" in result["errors"]

# update_post

@pytest.mark.asyncio
async def test_update_post_success(mocker):
	response = Response()
	pc = _import_post_ctrl()

	existing = Mock()
	existing.id = "p1"
	existing.author_id = "u1"
	existing.title = "old T"
	existing.content = "old C"
	existing.image_urls = []
	existing.plant_name = "old P"
	existing.tags = ["old"]
	existing.update = AsyncMock()

	mocker.patch("app.controllers.post.Post.get", new=AsyncMock(return_value=existing))
	 
	mocker.patch.object(pc.Post, "title", new="title", create=True)
	mocker.patch.object(pc.Post, "content", new="content", create=True)
	mocker.patch.object(pc.Post, "image_urls", new="image_urls", create=True)
	mocker.patch.object(pc.Post, "plant_name", new="plant_name", create=True)
	mocker.patch.object(pc.Post, "tags", new="tags", create=True)
	mocker.patch("app.controllers.post.os_client.update", return_value=None)

	payload = PostCreateSchema(title="new T", content="new C", author_id="u1", plant_name="new P", image_urls=["i"], tags=["x","y"])
	result = await pc.update_post("p1", "u1", payload, response)

	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "Post updated successfully"
	existing.update.assert_awaited()


@pytest.mark.asyncio
async def test_update_post_missing_ids():
	response = Response()
	pc = _import_post_ctrl()
	payload = PostCreateSchema(title="t", content="c", author_id="u1", plant_name="p")
	result = await pc.update_post("", "u1", payload, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Post ID is required"
	result2 = await pc.update_post("p1", "", payload, response)
	assert result2["message"] == "User ID is required"


@pytest.mark.asyncio
async def test_update_post_not_found(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.get", new=AsyncMock(return_value=None))
	payload = PostCreateSchema(title="t", content="c", author_id="u1", plant_name="p")
	result = await pc.update_post("p1", "u1", payload, response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Post not found"


@pytest.mark.asyncio
async def test_update_post_unauthorized(mocker):
	response = Response()
	pc = _import_post_ctrl()
	existing = Mock()
	existing.author_id = "other"
	mocker.patch("app.controllers.post.Post.get", new=AsyncMock(return_value=existing))
	payload = PostCreateSchema(title="t", content="c", author_id="u1", plant_name="p")
	result = await pc.update_post("p1", "u1", payload, response)
	assert response.status_code == status.HTTP_403_FORBIDDEN
	assert result["message"] == "Unauthorized"


@pytest.mark.asyncio
async def test_update_post_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.get", side_effect=Exception("oops"))
	payload = PostCreateSchema(title="t", content="c", author_id="u1", plant_name="p")
	result = await pc.update_post("p1", "u1", payload, response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to update post"
	assert "oops" in result["errors"]

# get_post_by_id

@pytest.mark.asyncio
async def test_get_post_by_id_success(mocker):
	response = Response()
	pc = _import_post_ctrl()
	post_obj = Mock()
	mocker.patch("app.controllers.post.Post.get", new=AsyncMock(return_value=post_obj))
	result = await pc.get_post_by_id("p1", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "Post retrieved successfully"


@pytest.mark.asyncio
async def test_get_post_by_id_missing():
	response = Response()
	pc = _import_post_ctrl()
	result = await pc.get_post_by_id("", response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Post ID is required"


@pytest.mark.asyncio
async def test_get_post_by_id_not_found(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.get", new=AsyncMock(return_value=None))
	result = await pc.get_post_by_id("p1", response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Post not found"


@pytest.mark.asyncio
async def test_get_post_by_id_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.get", side_effect=Exception("err"))
	result = await pc.get_post_by_id("p1", response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to retrieve post"

# get_recent_posts

@pytest.mark.asyncio
async def test_get_recent_posts_success(mocker):
	response = Response()
	pc = _import_post_ctrl()
	q = Mock()
	q.sort.return_value = q
	q.skip.return_value = q
	q.limit.return_value = q
	q.to_list = AsyncMock(return_value=[Mock()])
	mocker.patch("app.controllers.post.Post.find", return_value=q)
	result = await pc.get_recent_posts(response, 0, 10)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "Recent posts retrieved successfully"


@pytest.mark.asyncio
async def test_get_recent_posts_empty(mocker):
	response = Response()
	pc = _import_post_ctrl()
	q = Mock()
	q.sort.return_value = q
	q.skip.return_value = q
	q.limit.return_value = q
	q.to_list = AsyncMock(return_value=[])
	mocker.patch("app.controllers.post.Post.find", return_value=q)
	result = await pc.get_recent_posts(response)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "No posts found"
	assert result["data"] == []


@pytest.mark.asyncio
async def test_get_recent_posts_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.find", side_effect=Exception("db"))
	result = await pc.get_recent_posts(response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to retrieve recent posts"

# get_recent_posts_count

@pytest.mark.asyncio
async def test_get_recent_posts_count_nonzero(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.count", new=AsyncMock(return_value=3))
	result = await pc.get_recent_posts_count(response)
	assert response.status_code == status.HTTP_200_OK
	assert result["data"] == 3


@pytest.mark.asyncio
async def test_get_recent_posts_count_zero(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.count", new=AsyncMock(return_value=0))
	result = await pc.get_recent_posts_count(response)
	assert response.status_code == status.HTTP_200_OK
	assert result["data"] == 0
	assert result["message"] == "No posts found"


@pytest.mark.asyncio
async def test_get_recent_posts_count_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.count", side_effect=Exception("err"))
	result = await pc.get_recent_posts_count(response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to retrieve recent posts count"

# get_posts_by_author

@pytest.mark.asyncio
async def test_get_posts_by_author_success(mocker):
	response = Response()
	pc = _import_post_ctrl()
	q = Mock()
	q.sort.return_value = q
	q.to_list = AsyncMock(return_value=[Mock()])
	mocker.patch("app.controllers.post.Post.find", return_value=q)
	result = await pc.get_posts_by_author("u1", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "Posts by author retrieved successfully"


@pytest.mark.asyncio
async def test_get_posts_by_author_empty_author():
	response = Response()
	pc = _import_post_ctrl()
	result = await pc.get_posts_by_author("", response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Author ID is required"


@pytest.mark.asyncio
async def test_get_posts_by_author_not_found(mocker):
	response = Response()
	pc = _import_post_ctrl()
	q = Mock()
	q.sort.return_value = q
	q.to_list = AsyncMock(return_value=[])
	mocker.patch("app.controllers.post.Post.find", return_value=q)
	result = await pc.get_posts_by_author("u1", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "No posts found for this author"
	assert result["data"] == []


@pytest.mark.asyncio
async def test_get_posts_by_author_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.find", side_effect=Exception("err"))
	result = await pc.get_posts_by_author("u1", response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to retrieve posts by author"

# delete_post

@pytest.mark.asyncio
async def test_delete_post_success(mocker):
	response = Response()
	pc = _import_post_ctrl()
	post_obj = Mock()
	post_obj.id = "p1"
	post_obj.author_id = "u1"
	post_obj.image_urls = ["url1", "url2"]
	post_obj.delete = AsyncMock()
	mocker.patch("app.controllers.post.Post.get", new=AsyncMock(return_value=post_obj))

	 
	mocker.patch("app.controllers.post.delete_image", new=AsyncMock())

	 
	c_q = Mock()
	c_q.delete_many = AsyncMock()
	mocker.patch("app.controllers.post.Comment.find", return_value=c_q)
	 
	class _AlwaysTrue:
		def __eq__(self, other):
			return True
	mocker.patch.object(pc.Comment, "post_id", new=_AlwaysTrue(), create=True)

	v_q = Mock()
	v_q.delete_many = AsyncMock()
	mocker.patch("app.controllers.post.Vote.find", return_value=v_q)
	mocker.patch.object(pc.Vote, "target_id", new=_AlwaysTrue(), create=True)
	mocker.patch.object(pc.Vote, "target_type", new=_AlwaysTrue(), create=True)
 
	mocker.patch("app.controllers.post.os_client.delete", return_value=None)

	result = await pc.delete_post("p1", "u1", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "Post deleted successfully"
	post_obj.delete.assert_awaited()


@pytest.mark.asyncio
async def test_delete_post_missing_ids():
	response = Response()
	pc = _import_post_ctrl()
	result = await pc.delete_post("", "u1", response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Post ID is required"
	result2 = await pc.delete_post("p1", "", response)
	assert result2["message"] == "User ID is required"


@pytest.mark.asyncio
async def test_delete_post_not_found(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.get", new=AsyncMock(return_value=None))
	result = await pc.delete_post("p1", "u1", response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Post not found"


@pytest.mark.asyncio
async def test_delete_post_unauthorized(mocker):
	response = Response()
	pc = _import_post_ctrl()
	post_obj = Mock()
	post_obj.author_id = "other"
	mocker.patch("app.controllers.post.Post.get", new=AsyncMock(return_value=post_obj))
	result = await pc.delete_post("p1", "u1", response)
	assert response.status_code == status.HTTP_403_FORBIDDEN
	assert result["message"] == "Unauthorized"


@pytest.mark.asyncio
async def test_delete_post_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.get", side_effect=Exception("err"))
	result = await pc.delete_post("p1", "u1", response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to delete post"

# OpenSearch-based: by tag/plant

@pytest.mark.asyncio
async def test_get_posts_by_tag_and_plant_name_success(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", return_value={
		"hits": {"hits": [{"_id": "1"}, {"_id": "2"}]}
	})
	posts = [Mock(id="1"), Mock(id="2")]
	q = Mock()
	q.to_list = AsyncMock(return_value=posts)
	mocker.patch("app.controllers.post.Post.find", return_value=q)
	# Avoid ObjectId casting for string ids in tests
	mocker.patch("app.controllers.post.ObjectId", side_effect=lambda x: x)

	result = await pc.get_posts_by_tag_and_plant_name("rose", 1, 10, response)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "Posts matching the query retrieved successfully"
	assert [p.id for p in result["data"]] == ["1", "2"]


@pytest.mark.asyncio
async def test_get_posts_by_tag_and_plant_name_none_found(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", return_value={"hits": {"hits": []}})
	result = await pc.get_posts_by_tag_and_plant_name("rose", 1, 10, response)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "No posts found matching the query"
	assert result["data"] == []


@pytest.mark.asyncio
async def test_get_posts_by_tag_and_plant_name_empty_query():
	response = Response()
	pc = _import_post_ctrl()
	result = await pc.get_posts_by_tag_and_plant_name("", 1, 10, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Query is required"


@pytest.mark.asyncio
async def test_get_posts_by_tag_and_plant_name_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", side_effect=Exception("os"))
	result = await pc.get_posts_by_tag_and_plant_name("q", 1, 10, response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to retrieve posts by tag and plant name"

# OpenSearch-based: count by tag/plant

@pytest.mark.asyncio
async def test_get_posts_count_by_tag_and_plant_name_nonzero(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", return_value={
		"hits": {"hits": [{"_id": "1"}, {"_id": "2"}]}
	})
	result = await pc.get_posts_count_by_tag_and_plant_name("rose", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["data"] == 2


@pytest.mark.asyncio
async def test_get_posts_count_by_tag_and_plant_name_zero(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", return_value={"hits": {"hits": []}})
	result = await pc.get_posts_count_by_tag_and_plant_name("rose", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["data"] == 0
	assert result["message"] == "No posts found matching the query"


@pytest.mark.asyncio
async def test_get_posts_count_by_tag_and_plant_name_empty_query():
	response = Response()
	pc = _import_post_ctrl()
	result = await pc.get_posts_count_by_tag_and_plant_name("", response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Query is required"


@pytest.mark.asyncio
async def test_get_posts_count_by_tag_and_plant_name_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", side_effect=Exception("err"))
	result = await pc.get_posts_count_by_tag_and_plant_name("q", response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to retrieve posts count by tag and plant name"

# OpenSearch-based: match anything

@pytest.mark.asyncio
async def test_get_posts_by_matching_anything_success(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", return_value={
		"hits": {"hits": [{"_id": "1"}, {"_id": "2"}]}
	})
	posts = [Mock(id="1"), Mock(id="2")]
	q = Mock()
	q.to_list = AsyncMock(return_value=posts)
	mocker.patch("app.controllers.post.Post.find", return_value=q)
	mocker.patch("app.controllers.post.ObjectId", side_effect=lambda x: x)
	result = await pc.get_posts_by_matching_anything("term", 1, 10, response)
	assert response.status_code == status.HTTP_200_OK
	assert [p.id for p in result["data"]] == ["1", "2"]


@pytest.mark.asyncio
async def test_get_posts_by_matching_anything_none_found(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", return_value={"hits": {"hits": []}})
	q = Mock()
	q.to_list = AsyncMock(return_value=[])
	mocker.patch("app.controllers.post.Post.find", return_value=q)
	result = await pc.get_posts_by_matching_anything("term", 1, 10, response)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"].startswith("No posts found")
	assert result["data"] == []


@pytest.mark.asyncio
async def test_get_posts_by_matching_anything_empty_query():
	response = Response()
	pc = _import_post_ctrl()
	result = await pc.get_posts_by_matching_anything("", 1, 10, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Query is required"


@pytest.mark.asyncio
async def test_get_posts_by_matching_anything_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", side_effect=Exception("err"))
	result = await pc.get_posts_by_matching_anything("q", 1, 10, response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to retrieve posts by query"

# OpenSearch-based: match anything count

@pytest.mark.asyncio
async def test_get_posts_count_by_matching_anything_nonzero(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", return_value={
		"hits": {"hits": [{"_id": "1"}, {"_id": "2"}]}
	})
	result = await pc.get_posts_count_by_matching_anything("q", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["data"] == 2


@pytest.mark.asyncio
async def test_get_posts_count_by_matching_anything_zero(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", return_value={"hits": {"hits": []}})
	result = await pc.get_posts_count_by_matching_anything("q", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["data"] == 0
	assert result["message"].startswith("No posts found")


@pytest.mark.asyncio
async def test_get_posts_count_by_matching_anything_empty_query():
	response = Response()
	pc = _import_post_ctrl()
	result = await pc.get_posts_count_by_matching_anything("", response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Query is required"


@pytest.mark.asyncio
async def test_get_posts_count_by_matching_anything_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.os_client.search", side_effect=Exception("err"))
	result = await pc.get_posts_count_by_matching_anything("q", response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to retrieve posts count by matching anything"

# get_related_posts

@pytest.mark.asyncio
async def test_get_related_posts_missing_both():
	response = Response()
	pc = _import_post_ctrl()
	result = await pc.get_related_posts(None, None, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Tag or plant name is required"


@pytest.mark.asyncio
async def test_get_related_posts_with_tags_string(mocker):
	response = Response()
	pc = _import_post_ctrl()

	# When tags provided, for each tag we call Post.find({"tags": tag}).limit(2).to_list()
	q = Mock()
	q.limit.return_value = q
	q.to_list = AsyncMock(return_value=[Mock(), Mock()])
	mocker.patch("app.controllers.post.Post.find", return_value=q)

	result = await pc.get_related_posts("a,b", None, response)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "Related posts retrieved successfully"
	assert len(result["data"]) >= 2


@pytest.mark.asyncio
async def test_get_related_posts_with_invalid_tags_format(mocker):
	response = Response()
	pc = _import_post_ctrl()
	result = await pc.get_related_posts(123, None, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Invalid tags format"


@pytest.mark.asyncio
async def test_get_related_posts_none_found(mocker):
	response = Response()
	pc = _import_post_ctrl()
	q = Mock()
	q.limit.return_value = q
	q.to_list = AsyncMock(return_value=[])
	mocker.patch("app.controllers.post.Post.find", return_value=q)
	result = await pc.get_related_posts(["x"], "y", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "No related posts found"
	assert result["data"] == []


@pytest.mark.asyncio
async def test_get_related_posts_exception(mocker):
	response = Response()
	pc = _import_post_ctrl()
	mocker.patch("app.controllers.post.Post.find", side_effect=Exception("err"))
	result = await pc.get_related_posts(["x"], None, response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to retrieve related posts"

