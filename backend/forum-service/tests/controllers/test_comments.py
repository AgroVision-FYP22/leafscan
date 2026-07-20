import pytest
from fastapi import Response, status
from unittest.mock import Mock, AsyncMock

from app.controllers.comment import (
	create_comment,
	delete_comment,
	get_comments_by_post,
	update_comment,
)
from app.models.comment import Comment
from app.schemas.comment import CommentCreateSchema, CommentUpdateSchema

@pytest.mark.asyncio
async def test_create_comment_success(mocker):
	response = Response()

	 
	Post_in_ctrl = __import__("app.controllers.comment", fromlist=["Post"]).Post
	mocker.patch.object(Post_in_ctrl, "comment_count", new="comment_count", create=True)

	 
	insert_mock = AsyncMock()
	new_comment_obj = Mock()
	new_comment_obj.content = "Nice!"
	new_comment_obj.author_id = "u1"
	new_comment_obj.post_id = "p1"
	new_comment_obj.insert = insert_mock

	FakeCommentClass = mocker.Mock(return_value=new_comment_obj)
	mocker.patch("app.controllers.comment.Comment", new=FakeCommentClass)

 
	parent_post = Mock()
	parent_post.title = "Post Title"
	parent_post.author_id = "author_post"
	parent_post.id = "p1"
	parent_post.inc = AsyncMock()
	mocker.patch("app.controllers.comment.Post.get", new=AsyncMock(return_value=parent_post))

 
	mocker.patch("app.controllers.comment.requests.post", return_value=Mock(status_code=200))

	payload = CommentCreateSchema(content="Nice!", author_id="u1", post_id="p1")
	result = await create_comment(payload, response)

	assert response.status_code == status.HTTP_201_CREATED
	assert result["message"] == "Comment created successfully"
	 
	FakeCommentClass.assert_called_once()
	insert_mock.assert_awaited()
	parent_post.inc.assert_awaited_with({"comment_count": 1})


@pytest.mark.asyncio
async def test_create_comment_missing_body_none():
	response = Response()
	result = await create_comment(None, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Comment data is required"


@pytest.mark.asyncio
async def test_create_comment_incomplete_fields():
	response = Response()
	payload = CommentCreateSchema(content="", author_id="", post_id="p1")
	result = await create_comment(payload, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Comment data is incomplete"


@pytest.mark.asyncio
async def test_create_comment_post_not_found(mocker):
	response = Response()

 
	new_comment_obj = Mock()
	new_comment_obj.content = "Hello"
	new_comment_obj.author_id = "u1"
	new_comment_obj.post_id = "missing-post"
	new_comment_obj.insert = AsyncMock()
	mocker.patch("app.controllers.comment.Comment", new=mocker.Mock(return_value=new_comment_obj))

 
	mocker.patch("app.controllers.comment.Post.get", new=AsyncMock(return_value=None))

	payload = CommentCreateSchema(content="Hello", author_id="u1", post_id="missing-post")
	result = await create_comment(payload, response)

	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Post not found"


@pytest.mark.asyncio
async def test_create_comment_exception(mocker):
	response = Response()

	 
	mocker.patch("app.controllers.comment.Comment", side_effect=Exception("boom"))

	payload = CommentCreateSchema(content="Hello", author_id="u1", post_id="p1")
	result = await create_comment(payload, response)

	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to create comment"
	assert "boom" in result["errors"]


@pytest.mark.asyncio
async def test_create_comment_email_send_failure_is_ignored(mocker):
	response = Response()

	# Ensure controller's Post.comment_count is a simple, hashable key
	Post_in_ctrl = __import__("app.controllers.comment", fromlist=["Post"]).Post
	mocker.patch.object(Post_in_ctrl, "comment_count", new="comment_count", create=True)

	# Construct a valid new comment
	insert_mock = AsyncMock()
	new_comment_obj = Mock()
	new_comment_obj.content = "Great!"
	new_comment_obj.author_id = "u2"
	new_comment_obj.post_id = "p2"
	new_comment_obj.insert = insert_mock
	mocker.patch("app.controllers.comment.Comment", new=mocker.Mock(return_value=new_comment_obj))

	parent_post = Mock()
	parent_post.title = "Post Title"
	parent_post.author_id = "author_post"
	parent_post.id = "p2"
	parent_post.inc = AsyncMock()
	mocker.patch("app.controllers.comment.Post.get", new=AsyncMock(return_value=parent_post))

	# Email service failure should be ignored
	mocker.patch("app.controllers.comment.requests.post", side_effect=Exception("mail fail"))

	payload = CommentCreateSchema(content="Great!", author_id="u2", post_id="p2")
	result = await create_comment(payload, response)

	assert response.status_code == status.HTTP_201_CREATED
	assert result["message"] == "Comment created successfully"
	insert_mock.assert_awaited()
	parent_post.inc.assert_awaited_with({"comment_count": 1})


@pytest.mark.asyncio
async def test_create_comment_insert_failure(mocker):
	response = Response()

	# Valid constructed comment but insert fails
	failing_insert = AsyncMock(side_effect=Exception("insert fail"))
	new_comment_obj = Mock()
	new_comment_obj.content = "Boom"
	new_comment_obj.author_id = "u3"
	new_comment_obj.post_id = "p3"
	new_comment_obj.insert = failing_insert
	mocker.patch("app.controllers.comment.Comment", new=mocker.Mock(return_value=new_comment_obj))

	# Parent exists so we reach insert
	mocker.patch("app.controllers.comment.Post.get", new=AsyncMock(return_value=Mock()))

	payload = CommentCreateSchema(content="Boom", author_id="u3", post_id="p3")
	result = await create_comment(payload, response)

	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to create comment"
	assert "insert fail" in result["errors"]


@pytest.mark.asyncio
async def test_create_comment_empty_post_id_not_found(mocker):
	response = Response()

	# Comment with empty post_id
	new_comment_obj = Mock()
	new_comment_obj.content = "Hey"
	new_comment_obj.author_id = "u4"
	new_comment_obj.post_id = ""
	new_comment_obj.insert = AsyncMock()
	mocker.patch("app.controllers.comment.Comment", new=mocker.Mock(return_value=new_comment_obj))

	# Post.get returns None for empty id
	mocker.patch("app.controllers.comment.Post.get", new=AsyncMock(return_value=None))

	payload = CommentCreateSchema(content="Hey", author_id="u4", post_id="")
	result = await create_comment(payload, response)

	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Post not found"

# Tests: delete_comment

@pytest.mark.asyncio
async def test_delete_comment_success(mocker):
	response = Response()

	# Ensure controller's Post.comment_count is a simple, hashable key
	Post_in_ctrl = __import__("app.controllers.comment", fromlist=["Post"]).Post
	mocker.patch.object(Post_in_ctrl, "comment_count", new="comment_count", create=True)

	# Selected comment returned by Comment.get
	selected_comment = Mock()
	selected_comment.author_id = "u1"
	selected_comment.post_id = "p1"
	selected_comment.delete = AsyncMock()
	mocker.patch("app.controllers.comment.Comment.get", new=AsyncMock(return_value=selected_comment))

	# Parent post
	parent_post = Mock()
	parent_post.inc = AsyncMock()
	mocker.patch("app.controllers.comment.Post.get", new=AsyncMock(return_value=parent_post))

	result = await delete_comment("c1", "u1", response)

	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "Comment deleted successfully"
	selected_comment.delete.assert_awaited()
	parent_post.inc.assert_awaited()


@pytest.mark.asyncio
async def test_delete_comment_missing_id():
	response = Response()
	result = await delete_comment("", "u1", response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Comment id is required"


@pytest.mark.asyncio
async def test_delete_comment_missing_user():
	response = Response()
	result = await delete_comment("c1", "", response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "User id is required"


@pytest.mark.asyncio
async def test_delete_comment_not_found(mocker):
	response = Response()
	mocker.patch("app.controllers.comment.Comment.get", new=AsyncMock(return_value=None))
	result = await delete_comment("c1", "u1", response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Comment not found"


@pytest.mark.asyncio
async def test_delete_comment_unauthorized(mocker):
	response = Response()
	selected_comment = Mock()
	selected_comment.author_id = "another"
	mocker.patch("app.controllers.comment.Comment.get", new=AsyncMock(return_value=selected_comment))
	result = await delete_comment("c1", "u1", response)
	assert response.status_code == status.HTTP_403_FORBIDDEN
	assert result["message"] == "Unauthorized"


@pytest.mark.asyncio
async def test_delete_comment_parent_post_not_found(mocker):
	response = Response()
	selected_comment = Mock()
	selected_comment.author_id = "u1"
	selected_comment.post_id = "p-missing"
	selected_comment.delete = AsyncMock()
	mocker.patch("app.controllers.comment.Comment.get", new=AsyncMock(return_value=selected_comment))
	mocker.patch("app.controllers.comment.Post.get", new=AsyncMock(return_value=None))
	result = await delete_comment("c1", "u1", response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Post not found"


@pytest.mark.asyncio
async def test_delete_comment_exception(mocker):
	response = Response()
	mocker.patch("app.controllers.comment.Comment.get", side_effect=Exception("explode"))
	result = await delete_comment("c1", "u1", response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to delete comment"
	assert "explode" in result["errors"]


@pytest.mark.asyncio
async def test_delete_comment_delete_raises_exception(mocker):
	response = Response()

	# Found comment and parent post
	selected_comment = Mock()
	selected_comment.author_id = "u1"
	selected_comment.post_id = "p1"
	selected_comment.delete = AsyncMock(side_effect=Exception("delete fail"))
	mocker.patch("app.controllers.comment.Comment.get", new=AsyncMock(return_value=selected_comment))
	mocker.patch("app.controllers.comment.Post.get", new=AsyncMock(return_value=Mock()))

	result = await delete_comment("c1", "u1", response)

	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to delete comment"
	assert "delete fail" in result["errors"]


@pytest.mark.asyncio
async def test_delete_comment_inc_raises_exception(mocker):
	response = Response()

	# Ensure controller's Post.comment_count is a simple, hashable key
	Post_in_ctrl = __import__("app.controllers.comment", fromlist=["Post"]).Post
	mocker.patch.object(Post_in_ctrl, "comment_count", new="comment_count", create=True)

	selected_comment = Mock()
	selected_comment.author_id = "u1"
	selected_comment.post_id = "p1"
	selected_comment.delete = AsyncMock()
	mocker.patch("app.controllers.comment.Comment.get", new=AsyncMock(return_value=selected_comment))

	parent_post = Mock()
	parent_post.inc = AsyncMock(side_effect=Exception("inc fail"))
	mocker.patch("app.controllers.comment.Post.get", new=AsyncMock(return_value=parent_post))

	result = await delete_comment("c1", "u1", response)

	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to delete comment"
	assert "inc fail" in result["errors"]

# Tests: update_comment

@pytest.mark.asyncio
async def test_update_comment_success(mocker):
	response = Response()

	existing_comment = Mock()
	existing_comment.author_id = "u1"
	existing_comment.content = "old"
	existing_comment.update = AsyncMock()

	mocker.patch("app.controllers.comment.Comment.get", new=AsyncMock(return_value=existing_comment))

	# Patch Comment.content class attribute used as field key in update
	mocker.patch.object(
		target=__import__("app.controllers.comment", fromlist=["Comment"]).Comment,
		attribute="content",
		new="content_field",
		create=True,
	)

	payload = CommentUpdateSchema(content="new")
	result = await update_comment("c1", "u1", payload, response)

	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "Comment updated successfully"
	existing_comment.update.assert_awaited()


@pytest.mark.asyncio
async def test_update_comment_missing_id():
	response = Response()
	payload = CommentUpdateSchema(content="new")
	result = await update_comment("", "u1", payload, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Comment id is required"


@pytest.mark.asyncio
async def test_update_comment_missing_user():
	response = Response()
	payload = CommentUpdateSchema(content="new")
	result = await update_comment("c1", "", payload, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "User id is required"


@pytest.mark.asyncio
async def test_update_comment_not_found(mocker):
	response = Response()
	mocker.patch("app.controllers.comment.Comment.get", new=AsyncMock(return_value=None))
	payload = CommentUpdateSchema(content="new")
	result = await update_comment("c1", "u1", payload, response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "comment not found"


@pytest.mark.asyncio
async def test_update_comment_unauthorized(mocker):
	response = Response()
	existing_comment = Mock()
	existing_comment.author_id = "other"
	mocker.patch("app.controllers.comment.Comment.get", new=AsyncMock(return_value=existing_comment))
	payload = CommentUpdateSchema(content="new")
	result = await update_comment("c1", "u1", payload, response)
	assert response.status_code == status.HTTP_403_FORBIDDEN
	assert result["message"] == "Unauthorized"


@pytest.mark.asyncio
async def test_update_comment_exception(mocker):
	response = Response()
	mocker.patch("app.controllers.comment.Comment.get", side_effect=Exception("oops"))
	payload = CommentUpdateSchema(content="new")
	result = await update_comment("c1", "u1", payload, response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to update comment"
	assert "oops" in result["errors"]

# Test: get_comments_by_post

@pytest.mark.asyncio
async def test_get_comments_found(mocker):
    response = Response()

    # Mock a Comment object (as returned by Beanie)
    mock_comment = Mock()
    mock_comment.id = "1"
    mock_comment.content = "Nice post"
    mock_comment.post_id = "123"
    mock_comment.author_id = "user_1"

    # 
    mock_field = Mock()
    mock_field.__eq__ = Mock(return_value={"post_id": "123"})
    mocker.patch.object(Comment, "post_id", new=mock_field, create=True)

    # Mock the entire Comment.find().to_list() chain
    mock_find_result = AsyncMock(return_value=[mock_comment])
    mock_query = Mock()
    mock_query.to_list = mock_find_result
    
     
    mocker.patch.object(Comment, "find", return_value=mock_query)

    result = await get_comments_by_post("123", response)

    assert response.status_code == status.HTTP_200_OK
    assert result["message"] == "Comments retrieved successfully"
    assert len(result["data"]) == 1
    assert result["data"][0].id == "1"
    assert result["data"][0].content == "Nice post"

@pytest.mark.asyncio
async def test_get_comments_not_found(mocker):
    response = Response()

    # Patch the class attribute used in controller's field-based query
    mock_field = Mock()
    mock_field.__eq__ = Mock(return_value={"post_id": "123"})
    mocker.patch.object(Comment, "post_id", new=mock_field, create=True)

    # Mock Beanie query returning empty list
    mock_find_result = AsyncMock(return_value=[])
    mock_query = Mock()
    mock_query.to_list = mock_find_result
    mocker.patch.object(Comment, "find", return_value=mock_query)

    result = await get_comments_by_post("123", response)

    assert response.status_code == status.HTTP_200_OK
    assert result["message"] == "No comments found for the given post ID"
    assert result["data"] == []

@pytest.mark.asyncio
async def test_get_comments_invalid_post_id():
    response = Response()
    result = await get_comments_by_post("", response)

    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert result["message"] == "Post id is required"

@pytest.mark.asyncio
async def test_get_comments_exception(mocker):
    response = Response()

    # Patch the class attribute used in controller's field-based query
    mock_field = Mock()
    mock_field.__eq__ = Mock(return_value={"post_id": "123"})
    mocker.patch.object(Comment, "post_id", new=mock_field, create=True)

    # Simulate Beanie query raising exception
    mock_find_result = AsyncMock(side_effect=Exception("DB error"))
    mock_query = Mock()
    mock_query.to_list = mock_find_result
    mocker.patch.object(Comment, "find", return_value=mock_query)

    result = await get_comments_by_post("123", response)

    assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
    assert result["message"] == "Failed to retrieve comments"
    assert "DB error" in result["errors"]