export interface Post {
  _id: string;
  title: string;
  content: string;
  author_id: string;
  image_urls?: string[];
  plant_name: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
  upvote_count: number;
  downvote_count: number;
  comment_count: number;
}

export interface Comment {
  _id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  upvote_count: number;
  downvote_count: number;
}

export interface Vote {
  _id: string;
  user_id: string;
  target_id: string; // Can be post_id or comment_id
  target_type: "post" | "comment";
  vote_type: 0 | 1; // 0 for downvote, 1 for upvote
  created_at: string;
}

export interface ForumUser {
  _id: string;
  first_name: string;
  last_name: string;
  profile_picture?: string;
}

export interface PostCreateSchema {
  title: string;
  content: string;
  author_id: string;
  plant_name: string;
  image_urls?: string[];
  tags?: string[];
}

export interface PostUpdateSchema {
  title?: string;
  content?: string;
  plant_name?: string;
  image_urls?: string[];
  tags?: string[];
}

export interface CommentCreateSchema {
  content: string;
  author_id: string;
  post_id: string;
}
