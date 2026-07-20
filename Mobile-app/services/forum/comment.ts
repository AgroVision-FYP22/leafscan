/* eslint-disable import/no-unresolved */
import { CommentCreateSchema } from "@/types/forum";
import { getToken, getUserId } from "@/utils/user";
import { BACKEND_URL } from "@env";
import axios from "axios";
const FORUM_URL = `${BACKEND_URL}/forum`;

console.log("Forum Service URL:", FORUM_URL);

export const addComment = async (commentData: CommentCreateSchema) => {
  try {
    const token = await getToken();
    const response = await axios.post(`${FORUM_URL}/comment`, commentData, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error adding comment:", error);
    //throw error;
  }
};

export const getCommentsByPostId = async (postId: string) => {
  try {
    const token = await getToken();
    const response = await axios.get(`${FORUM_URL}/comment/${postId}`, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching comments by post ID:", error);
  }
};

export const deleteComment = async (commentId: string) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();
    const response = await axios.delete(`${FORUM_URL}/comment/${commentId}`, {
      params: {
        user_id: user_id || "testUser",
      }, // replace with actual user ID
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error deleting comment:", error);
    //throw error;
  }
};

export const updateComment = async (commentId: string, content: string) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();
    const response = await axios.put(
      `${FORUM_URL}/comment/${commentId}`,
      { content },
      {
        params: {
          user_id: user_id || "testUser",
        }, // replace with actual user ID
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating comment:", error);
    //throw error;
  }
};
