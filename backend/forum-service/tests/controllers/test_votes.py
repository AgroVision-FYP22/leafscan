import pytest
from fastapi import Response, status
from unittest.mock import Mock, AsyncMock

from app.controllers.vote import (
	add_vote,
	delete_vote,
	remove_vote,
	has_voted,
	toggle_vote,
)
from app.schemas.vote import VoteCreateSchema

# add_vote

@pytest.mark.asyncio
async def test_add_vote_success_post_upvote(mocker):
	response = Response()
	 
	new_vote = Mock()
	new_vote.insert = AsyncMock()
	FakeVote = mocker.Mock()
	FakeVote.find_one = AsyncMock(return_value=None)
	FakeVote.return_value = new_vote
	mocker.patch("app.controllers.vote.Vote", new=FakeVote)

	 
	post = Mock()
	post.upvote_count = 0
	post.downvote_count = 0
	post.save = AsyncMock()
	mocker.patch("app.controllers.vote.Post.get", new=AsyncMock(return_value=post))

	payload = VoteCreateSchema(user_id="u1", target_type="post", target_id="p1", vote_type=1)
	result = await add_vote(payload, response)

	assert response.status_code == status.HTTP_201_CREATED
	assert result["message"] == "Vote created successfully"
	assert post.upvote_count == 1
	post.save.assert_awaited()
	new_vote.insert.assert_awaited()


@pytest.mark.asyncio
async def test_add_vote_success_comment_downvote(mocker):
	response = Response()
	new_vote = Mock()
	new_vote.insert = AsyncMock()
	FakeVote = mocker.Mock()
	FakeVote.find_one = AsyncMock(return_value=None)
	FakeVote.return_value = new_vote
	mocker.patch("app.controllers.vote.Vote", new=FakeVote)

	comment = Mock()
	comment.upvote_count = 0
	comment.downvote_count = 0
	comment.save = AsyncMock()
	mocker.patch("app.controllers.vote.Comment.get", new=AsyncMock(return_value=comment))

	payload = VoteCreateSchema(user_id="u1", target_type="comment", target_id="c1", vote_type=0)
	result = await add_vote(payload, response)

	assert response.status_code == status.HTTP_201_CREATED
	assert result["message"] == "Vote created successfully"
	assert comment.downvote_count == 1
	comment.save.assert_awaited()
	new_vote.insert.assert_awaited()


@pytest.mark.asyncio
async def test_add_vote_missing_body_none():
	response = Response()
	result = await add_vote(None, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Vote data is required"


@pytest.mark.asyncio
async def test_add_vote_invalid_data():
	response = Response()
	 
	payload = VoteCreateSchema(user_id="", target_type="post", target_id="", vote_type=2)
	 
	result = await add_vote(payload, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Invalid vote data"


@pytest.mark.asyncio
async def test_add_vote_duplicate_vote(mocker):
	response = Response()
	mocker.patch("app.controllers.vote.Vote.find_one", new=AsyncMock(return_value=Mock()))
	payload = VoteCreateSchema(user_id="u1", target_type="post", target_id="p1", vote_type=1)
	result = await add_vote(payload, response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Vote already exists"


@pytest.mark.asyncio
async def test_add_vote_post_not_found(mocker):
	response = Response()
	new_vote = Mock(); new_vote.insert = AsyncMock()
	FakeVote = mocker.Mock(); FakeVote.find_one = AsyncMock(return_value=None); FakeVote.return_value = new_vote
	mocker.patch("app.controllers.vote.Vote", new=FakeVote)
	mocker.patch("app.controllers.vote.Post.get", new=AsyncMock(return_value=None))
	payload = VoteCreateSchema(user_id="u1", target_type="post", target_id="missing", vote_type=1)
	result = await add_vote(payload, response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Post not found"


@pytest.mark.asyncio
async def test_add_vote_invalid_target_type_with_fake_payload(mocker):
	response = Response()
	 
	class FakePayload:
		def __init__(self):
			self.user_id = "u1"
			self.target_type = "invalid"
			self.target_id = "x1"
			self.vote_type = 1

		def model_dump(self):
			return {
				"user_id": self.user_id,
				"target_type": self.target_type,
				"target_id": self.target_id,
				"vote_type": self.vote_type,
			}

	new_vote = Mock(); new_vote.insert = AsyncMock()
	FakeVote = mocker.Mock(); FakeVote.find_one = AsyncMock(return_value=None); FakeVote.return_value = new_vote
	mocker.patch("app.controllers.vote.Vote", new=FakeVote)
	result = await add_vote(FakePayload(), response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "Invalid target type"


@pytest.mark.asyncio
async def test_add_vote_exception(mocker):
	response = Response()
	mocker.patch("app.controllers.vote.Vote.find_one", side_effect=Exception("db"))
	payload = VoteCreateSchema(user_id="u1", target_type="post", target_id="p1", vote_type=1)
	result = await add_vote(payload, response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to create vote"

# delete_vote

@pytest.mark.asyncio
async def test_delete_vote_success_post(mocker):
	response = Response()
	vote = Mock()
	vote.user_id = "u1"
	vote.target_type = "post"
	vote.target_id = "p1"
	vote.vote_type = 1
	vote.delete = AsyncMock()
	mocker.patch("app.controllers.vote.Vote.find_one", new=AsyncMock(return_value=vote))

	post = Mock()
	post.upvote_count = 1
	post.downvote_count = 0
	post.save = AsyncMock()
	mocker.patch("app.controllers.vote.Post.get", new=AsyncMock(return_value=post))

	result = await delete_vote("u1", "post", "p1", response)
	assert response.status_code == status.HTTP_204_NO_CONTENT
	assert result["message"] == "Vote deleted successfully"
	assert post.upvote_count == 0
	post.save.assert_awaited()
	vote.delete.assert_awaited()


@pytest.mark.asyncio
async def test_delete_vote_success_comment(mocker):
	response = Response()
	vote = Mock()
	vote.user_id = "u1"
	vote.target_type = "comment"
	vote.target_id = "c1"
	vote.vote_type = 0
	vote.delete = AsyncMock()
	mocker.patch("app.controllers.vote.Vote.find_one", new=AsyncMock(return_value=vote))

	comment = Mock()
	comment.upvote_count = 0
	comment.downvote_count = 1
	comment.save = AsyncMock()
	mocker.patch("app.controllers.vote.Comment.get", new=AsyncMock(return_value=comment))

	result = await delete_vote("u1", "comment", "c1", response)
	assert response.status_code == status.HTTP_204_NO_CONTENT
	assert comment.downvote_count == 0
	comment.save.assert_awaited()
	vote.delete.assert_awaited()


@pytest.mark.asyncio
async def test_delete_vote_invalid_inputs():
	response = Response()
	result = await delete_vote(None, "post", "p1", response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "User ID is required"
	result2 = await delete_vote("u1", "invalid", "p1", response)
	assert result2["message"] == "Invalid target type"
	result3 = await delete_vote("u1", "post", None, response)
	assert result3["message"] == "Target ID is required"


@pytest.mark.asyncio
async def test_delete_vote_not_found(mocker):
	response = Response()
	mocker.patch("app.controllers.vote.Vote.find_one", new=AsyncMock(return_value=None))
	result = await delete_vote("u1", "post", "p1", response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Vote not found"


@pytest.mark.asyncio
async def test_delete_vote_post_not_found(mocker):
	response = Response()
	vote = Mock()
	vote.user_id = "u1"
	vote.target_type = "post"
	vote.target_id = "p1"
	vote.vote_type = 0
	mocker.patch("app.controllers.vote.Vote.find_one", new=AsyncMock(return_value=vote))
	mocker.patch("app.controllers.vote.Post.get", new=AsyncMock(return_value=None))
	result = await delete_vote("u1", "post", "p1", response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Post not found"


@pytest.mark.asyncio
async def test_delete_vote_exception(mocker):
	response = Response()
	mocker.patch("app.controllers.vote.Vote.find_one", side_effect=Exception("err"))
	result = await delete_vote("u1", "post", "p1", response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to delete vote"

# remove_vote

@pytest.mark.asyncio
async def test_remove_vote_success_post(mocker):
	response = Response()
	vote = Mock()
	vote.id = "v1"
	vote.user_id = "u1"
	vote.target_type = "post"
	vote.target_id = "p1"
	vote.vote_type = 1
	vote.delete = AsyncMock()
	mocker.patch("app.controllers.vote.Vote.get", new=AsyncMock(return_value=vote))

	post = Mock()
	post.upvote_count = 1
	post.downvote_count = 0
	post.save = AsyncMock()
	mocker.patch("app.controllers.vote.Post.get", new=AsyncMock(return_value=post))

	result = await remove_vote("v1", "u1", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["message"] == "Vote removed successfully"
	assert post.upvote_count == 0
	post.save.assert_awaited()
	vote.delete.assert_awaited()


@pytest.mark.asyncio
async def test_remove_vote_not_found(mocker):
	response = Response()
	mocker.patch("app.controllers.vote.Vote.get", new=AsyncMock(return_value=None))
	result = await remove_vote("v1", "u1", response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Vote not found"


@pytest.mark.asyncio
async def test_remove_vote_unauthorized(mocker):
	response = Response()
	vote = Mock()
	vote.user_id = "other"
	mocker.patch("app.controllers.vote.Vote.get", new=AsyncMock(return_value=vote))
	result = await remove_vote("v1", "u1", response)
	assert response.status_code == status.HTTP_403_FORBIDDEN
	assert "Forbidden" in list(result.keys()) or "Forbidden" in str(result)


@pytest.mark.asyncio
async def test_remove_vote_post_not_found(mocker):
	response = Response()
	vote = Mock()
	vote.user_id = "u1"
	vote.target_type = "post"
	vote.target_id = "p1"
	vote.vote_type = 0
	mocker.patch("app.controllers.vote.Vote.get", new=AsyncMock(return_value=vote))
	mocker.patch("app.controllers.vote.Post.get", new=AsyncMock(return_value=None))
	result = await remove_vote("v1", "u1", response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Post not found"


@pytest.mark.asyncio
async def test_remove_vote_exception(mocker):
	response = Response()
	mocker.patch("app.controllers.vote.Vote.get", side_effect=Exception("err"))
	result = await remove_vote("v1", "u1", response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to remove vote"

# has_voted

@pytest.mark.asyncio
async def test_has_voted_invalid_inputs():
	response = Response()
	result = await has_voted(None, "post", "p1", response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	assert result["message"] == "User ID is required"
	result2 = await has_voted("u1", "invalid", "p1", response)
	assert result2["message"] == "Invalid target type"
	result3 = await has_voted("u1", "post", None, response)
	assert result3["message"] == "Target ID is required"


@pytest.mark.asyncio
async def test_has_voted_true(mocker):
	response = Response()
	vote = Mock()
	vote.vote_type = 1
	mocker.patch("app.controllers.vote.Vote.find_one", new=AsyncMock(return_value=vote))
	result = await has_voted("u1", "post", "p1", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["data"] == {"voted": True, "type": 1}


@pytest.mark.asyncio
async def test_has_voted_false(mocker):
	response = Response()
	mocker.patch("app.controllers.vote.Vote.find_one", new=AsyncMock(return_value=None))
	result = await has_voted("u1", "post", "p1", response)
	assert response.status_code == status.HTTP_200_OK
	assert result["data"] == {"voted": False, "type": None}


@pytest.mark.asyncio
async def test_has_voted_exception(mocker):
	response = Response()
	mocker.patch("app.controllers.vote.Vote.find_one", side_effect=Exception("err"))
	result = await has_voted("u1", "post", "p1", response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to check vote status"

# toggle_vote

@pytest.mark.asyncio
async def test_toggle_vote_invalid_inputs():
	response = Response()
	result = await toggle_vote(None, "post", "p1", response)
	assert response.status_code == status.HTTP_400_BAD_REQUEST
	result2 = await toggle_vote("u1", "invalid", "p1", response)
	assert result2["message"] == "Invalid target type"
	result3 = await toggle_vote("u1", "post", None, response)
	assert result3["message"] == "Target ID is required"


@pytest.mark.asyncio
async def test_toggle_vote_not_found(mocker):
	response = Response()
	mocker.patch("app.controllers.vote.Vote.find_one", new=AsyncMock(return_value=None))
	result = await toggle_vote("u1", "post", "p1", response)
	assert response.status_code == status.HTTP_404_NOT_FOUND
	assert result["message"] == "Vote not found"


@pytest.mark.asyncio
async def test_toggle_vote_up_to_down_post(mocker):
	response = Response()
	existing_vote = Mock()
	existing_vote.vote_type = 1   
	existing_vote.save = AsyncMock()
	mocker.patch("app.controllers.vote.Vote.find_one", new=AsyncMock(return_value=existing_vote))

	post = Mock()
	post.upvote_count = 2
	post.downvote_count = 3
	post.save = AsyncMock()
	mocker.patch("app.controllers.vote.Post.get", new=AsyncMock(return_value=post))

	result = await toggle_vote("u1", "post", "p1", response)
	assert response.status_code == status.HTTP_200_OK
	assert post.upvote_count == 1
	assert post.downvote_count == 4
	assert existing_vote.vote_type == 0
	post.save.assert_awaited()
	existing_vote.save.assert_awaited()


@pytest.mark.asyncio
async def test_toggle_vote_down_to_up_comment(mocker):
	response = Response()
	existing_vote = Mock()
	existing_vote.vote_type = 0   
	existing_vote.save = AsyncMock()
	mocker.patch("app.controllers.vote.Vote.find_one", new=AsyncMock(return_value=existing_vote))

	comment = Mock()
	comment.upvote_count = 0
	comment.downvote_count = 2
	comment.save = AsyncMock()
	mocker.patch("app.controllers.vote.Comment.get", new=AsyncMock(return_value=comment))

	result = await toggle_vote("u1", "comment", "c1", response)
	assert response.status_code == status.HTTP_200_OK
	assert comment.downvote_count == 1
	assert comment.upvote_count == 1
	assert existing_vote.vote_type == 1
	comment.save.assert_awaited()
	existing_vote.save.assert_awaited()


@pytest.mark.asyncio
async def test_toggle_vote_exception(mocker):
	response = Response()
	mocker.patch("app.controllers.vote.Vote.find_one", side_effect=Exception("err"))
	result = await toggle_vote("u1", "post", "p1", response)
	assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
	assert result["message"] == "Failed to toggle vote"

