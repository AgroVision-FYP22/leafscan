import axios from "axios";

import { getToken, getUserId } from "@/utils/user";
// eslint-disable-next-line import/no-unresolved
import { BACKEND_URL } from "@env";
const FORUM_URL = `${BACKEND_URL}/forum`;

console.log("Forum Service URL:", FORUM_URL);
export const addPostVote = async (postId: string, vote_type: number) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();

    const response = await axios.post(
      `${FORUM_URL}/vote`,
      {
        user_id: user_id || "testUser", // replace with actual user ID
        target_type: "post",
        target_id: postId,
        vote_type: vote_type,
      },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error voting on post:", error);
    throw error;
  }
};

export const removePostVote = async (target_id: string) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();

    const response = await axios.delete(`${FORUM_URL}/vote`, {
      params: {
        user_id: user_id || "testUser", // replace with actual user ID
        target_type: "post",
        target_id: target_id,
      },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error removing post vote:", error);
    throw error;
  }
};

export const togglePostVote = async (postId: string) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();

    const response = await axios.put(
      `${FORUM_URL}/vote/toggle`,
      {},
      {
        params: {
          user_id: user_id || "testUser", // replace with actual user ID
          target_type: "post",
          target_id: postId,
        },
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error toggling post vote:", error);
    throw error;
  }
};

export const hasVotedOnPost = async (postId: string) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();

    const response = await axios.get(`${FORUM_URL}/vote/check`, {
      params: {
        user_id: user_id || "testUser", // replace with actual user ID
        target_type: "post",
        target_id: postId,
      },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error checking if user has voted on post:", error);
    throw error;
  }
};

export const addCommentVote = async (commentId: string, vote_type: number) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();

    const response = await axios.post(
      `${FORUM_URL}/vote`,
      {
        user_id: user_id || "testUser", // replace with actual user ID
        target_type: "comment",
        target_id: commentId,
        vote_type: vote_type,
      },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error voting on comment:", error);
    throw error;
  }
};

export const removeCommentVote = async (target_id: string) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();

    const response = await axios.delete(`${FORUM_URL}/vote`, {
      params: {
        user_id: user_id || "testUser", // replace with actual user ID
        target_type: "comment",
        target_id: target_id,
      },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error removing comment vote:", error);
    throw error;
  }
};

export const toggleCommentVote = async (commentId: string) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();

    const response = await axios.put(
      `${FORUM_URL}/vote/toggle`,
      {},
      {
        params: {
          user_id: user_id || "testUser", // replace with actual user ID
          target_type: "comment",
          target_id: commentId,
        },
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error toggling comment vote:", error);
    throw error;
  }
};

export const hasVotedOnComment = async (commentId: string) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();

    const response = await axios.get(`${FORUM_URL}/vote/check`, {
      params: {
        user_id: user_id || "testUser", // replace with actual user ID
        target_type: "comment",
        target_id: commentId,
      },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error checking if user has voted on comment:", error);
    throw error;
  }
};
