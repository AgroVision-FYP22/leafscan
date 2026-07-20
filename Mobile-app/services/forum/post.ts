import axios from "axios";
//import qs from "qs";
import { PostCreateSchema, PostUpdateSchema } from "@/types/forum";

import { getToken, getUserId } from "@/utils/user";
// eslint-disable-next-line import/no-unresolved
import { BACKEND_URL } from "@env";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import mime from "mime";
import { Alert } from "react-native";

const FORUM_URL = `${BACKEND_URL}/forum`;
const AUTH_URL = `${BACKEND_URL}/auth`;
console.log("Forum Service URL:", FORUM_URL);
console.log("Auth Service URL:", AUTH_URL);

export const getLatestPosts = async (start: number, limit: number) => {
  try {
    const token = await getToken();
    const response = await axios.get(`${FORUM_URL}/post/latest`, {
      params: { start, limit },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    //console.log(response);
    return response.data;
  } catch (error) {
    console.error("Error fetching latest posts:", error);
    // throw error;
  }
};

export const getLatestPostCount = async () => {
  try {
    const token = await getToken();
    const response = await axios.get(`${FORUM_URL}/post/latest/count`, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching latest post count:", error);
    //throw error;
  }
};

export const createPost = async (postData: PostCreateSchema) => {
  try {
    const token = await getToken();
    const response = await axios.post(`${FORUM_URL}/post`, postData, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    //Alert.alert("Post created successfully!");
    return response.data;
  } catch (error) {
    console.error("Error creating post:", error);
    Alert.alert("Failed to create post");
    //throw error;
  }
};

export const getPostById = async (postId: string) => {
  try {
    const token = await getToken();
    const response = await axios.get(`${FORUM_URL}/post/${postId}`, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching post by ID:", error);
    Alert.alert("Failed to fetch post");
    //throw error;
  }
};

export const updatePost = async (
  postId: string,
  postData: PostUpdateSchema
) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();

    const response = await axios.put(`${FORUM_URL}/post/${postId}`, postData, {
      params: {
        user_id: user_id || "testUser",
      }, // replace with actual user ID
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    Alert.alert("Post updated successfully!");
    return response.data;
  } catch (error) {
    console.error("Error updating post:", error);
    Alert.alert("Failed to update post");
    // throw error;
  }
};

export const deletePost = async (postId: string) => {
  try {
    const token = await getToken();
    const user_id = await getUserId();

    const response = await axios.delete(`${FORUM_URL}/post/${postId}`, {
      params: {
        user_id: user_id || "testUser",
      }, // Replace with actual user ID
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    Alert.alert("Post deleted successfully!");
    return response.data;
  } catch (error) {
    console.error("Error deleting post:", error);
    Alert.alert("Failed to delete post");
    //throw error;
  }
};

const checkFile = async (uri: string) => {
  try {
    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (!fileInfo.exists) {
      //console.log("File does not exist at path:", uri);
      return false;
    }
    //console.log("File exists at path:", uri);
    return true;
  } catch (error) {
    console.error("Error checking file:", error);
    return false;
  }
};

export const uploadPostImages = async (
  images: ImagePicker.ImagePickerAsset[]
) => {
  if (!images || images.length === 0) return null;

  const body = { images: [] as any[] };

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    ////console.log("Uploading image:", img.uri);

    const uri = img.uri.startsWith("file://") ? img.uri : `file://${img.uri}`;

    // (optional) check if file exists
    if (!(await checkFile(uri))) {
      Alert.alert("File not found", `Image file not found at path: ${uri}`);
      continue;
    }

    const imageBits = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    body.images.push({
      name: img.fileName ?? `image${i}.jpg`,
      type: mime.getType(uri) || "image/jpeg",
      content: imageBits,
    });
  }

  try {
    const token = await getToken();
    const response = await axios.post(`${FORUM_URL}/upload/json`, body, {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    //console.log("Upload success:", response.data);
    return response.data.data;
  } catch (error: any) {
    console.error(
      "Error uploading post images:",
      error.response?.data || error.message || error
    );
    Alert.alert(
      "Failed to upload images",
      error.response?.data?.message || error.message || "Unknown error"
    );
  }
};

export const deletePostImages = async (image_urls: string[]) => {
  try {
    const token = await getToken();
    const response = await axios.delete(`${FORUM_URL}/upload`, {
      data: { image_urls },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    //Alert.alert("Images deleted successfully!");
    return response.data;
  } catch (error) {
    console.error("Error deleting post images:", error);
    Alert.alert("Failed to delete images");
    //throw error;
  }
};

export const searchPosts = async (
  query: string,
  start: number,
  limit: number
) => {
  try {
    const token = await getToken();
    const response = await axios.get(`${FORUM_URL}/post/filter`, {
      params: { query, start, limit },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error searching posts:", error);
    Alert.alert("Failed to search posts");
    //throw error;
  }
};

export const getSearchPostCount = async (query: string) => {
  try {
    const token = await getToken();
    const response = await axios.get(`${FORUM_URL}/post/filter/count`, {
      params: { query },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching search post count:", error);
    Alert.alert("Failed to fetch search post count");
    //throw error;
  }
};

export const deepSearchPosts = async (
  query: string,
  start: number,
  limit: number
) => {
  try {
    const token = await getToken();
    const response = await axios.get(`${FORUM_URL}/post/search`, {
      params: { query, start, limit },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error deep searching posts:", error);
    Alert.alert("Failed to deep search posts");
    //throw error;
  }
};

export const getDeepSearchPostCount = async (query: string) => {
  try {
    const token = await getToken();
    const response = await axios.get(`${FORUM_URL}/post/search/count`, {
      params: { query },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching deep search post count:", error);
    Alert.alert("Failed to fetch deep search post count");
    //throw error;
  }
};

export const getAuthorDetails = async (author_id: string) => {
  let details = {
    username: "Unknown User",
    avatar_url:
      "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y",
  };
  try {
    const token = await getToken();
    const response = await axios.post(
      `${AUTH_URL}/get-user`,
      { user_id: author_id }, //"ae07946a-1229-4694-959b-f040c26840a3"
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (response.data?.user?.user_metadata) {
      const userData = response.data?.user?.user_metadata;
      const username = userData.full_name || userData.username || "Unknown";
      const avatar_url = userData.avatar_url;

      return {
        username,
        avatar_url,
      };
    }
  } catch (error) {
    console.error("Error fetching author details:", error);
    return details;
    //throw error;
  }
};
