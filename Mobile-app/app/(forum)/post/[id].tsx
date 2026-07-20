import DeletePostModal from "@/components/forum/modals/DeletePost";
import EditPostModal from "@/components/forum/modals/EditPost";
import { Colors } from "@/constants/Colors";
import { Spacing } from "@/constants/Spacing";
import {
  deletePost,
  getAuthorDetails,
  getPostById,
} from "@/services/forum/post";
import {
  addPostVote,
  hasVotedOnPost,
  removePostVote,
  togglePostVote,
} from "@/services/forum/vote";
import { Post } from "@/types/forum";
import { getTimeAgo } from "@/utils/time";
import { getUserId } from "@/utils/user";
import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Clock,
  Edit2,
  MessageCircle,
  Share2,
  Trash,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function PostDetailPage() {
  const { id } = useLocalSearchParams();
  const [post, setPost] = useState<Post | null>(null);
  //const [userVote, setUserVote] = useState<"up" | "down" | null>(null);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"edit" | "delete" | null>(null);
  const [currUserId, setCurrUserId] = useState<string | null>(null);

  const [hasVotedPost, setHasVotedPost] = useState(false);
  const [postVoteType, setPostVoteType] = useState(0);

  const [author, setAuthor] = useState<{
    username: string;
    avatar_url: string;
  }>({
    username: "",
    avatar_url: "",
  });

  useEffect(() => {
    const fetchAuthor = async () => {
      if (post && post.author_id) {
        const details = await getAuthorDetails(post.author_id);
        setAuthor(details as { username: string; avatar_url: string });
      }
    };
    fetchAuthor();
  }, [post]);

  useEffect(() => {
    const fetchVoteStatus = async () => {
      if (post && post._id) {
        try {
          const response = await hasVotedOnPost(post._id);
          if (response.data) {
            ////console.log("Vote status fetched:", response.data);
            setHasVotedPost(response.data.voted);
            setPostVoteType(response.data.type);
          }
        } catch (error) {
          console.error("Failed to fetch vote status:", error);
        }
      }
    };
    fetchVoteStatus();
    ////console.log("has voted:", hasVotedPost, "type:", postVoteType);
  }, [post]);

  const handleVote = async (type: number) => {
    if (!hasVotedPost) {
      try {
        const postVoteData = await addPostVote(post?._id!, type);
        if (postVoteData?.errors) {
          console.error("Error voting on post:", postVoteData?.errors);
        } else {
          setPost(
            (prevPost) =>
              ({
                ...prevPost,
                upvote_count:
                  type === 1
                    ? prevPost!.upvote_count + 1
                    : prevPost!.upvote_count,
                downvote_count:
                  type === 0
                    ? prevPost!.downvote_count + 1
                    : prevPost!.downvote_count,
              } as Post)
          );
        }
      } catch (error) {
        console.error("Error handling vote:", error);
      }
    } else {
      try {
        const removeVoteData = await removePostVote(post?._id!);
        if (removeVoteData?.errors) {
          console.error(
            "Error removing vote from post:",
            removeVoteData?.errors
          );
        } else {
          setPost(
            (prevPost) =>
              ({
                ...prevPost,
                upvote_count:
                  type === 1
                    ? prevPost!.upvote_count - 1
                    : prevPost!.upvote_count,
                downvote_count:
                  type === 0
                    ? prevPost!.downvote_count - 1
                    : prevPost!.downvote_count,
              } as Post)
          );
        }
      } catch (error) {
        console.error("Error handling vote removal:", error);
      }
    }
  };

  const handleToggleVote = async () => {
    try {
      const oldVoteType = postVoteType;
      const toggleVoteData = await togglePostVote(post!._id);
      if (toggleVoteData?.errors) {
        console.error("Error toggling post vote:", toggleVoteData?.errors);
      } else {
        setHasVotedPost(true);
        setPostVoteType(oldVoteType === 1 ? 0 : 1);
        setPost(
          (prevPost) =>
            ({
              ...prevPost,
              upvote_count:
                oldVoteType === 1
                  ? prevPost?.upvote_count
                    ? prevPost?.upvote_count - 1
                    : 0
                  : prevPost?.upvote_count || 0 + 1,
              downvote_count:
                oldVoteType === 0
                  ? prevPost?.downvote_count
                    ? prevPost?.downvote_count - 1
                    : 0
                  : prevPost?.downvote_count || 0 + 1,
            } as Post)
        );
      }
    } catch (error) {
      console.error("Error toggling post vote:", error);
    }
  };

  useEffect(() => {
    const fetchUserId = async () => {
      const userId = await getUserId();
      if (!userId || userId === "undefined") {
        return;
      }
      setCurrUserId(userId);
    };
    fetchUserId();
  }, []);

  useEffect(() => {
    const fetchPost = async (postId: string) => {
      try {
        setLoading(true);
        const PostResponse = await getPostById(postId);
        if (PostResponse?.errors) {
          console.error("Failed to fetch post:", PostResponse?.errors);
        }
        if (PostResponse.data) {
          setPost(PostResponse.data);
        }
      } catch (error) {
        console.error("Error fetching post:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchPost(id as string);
    }
  }, [id]);

  const handleDeletion = async () => {
    if (!post || !post._id) {
      Alert.alert("No post to delete");
    }
    try {
      const deleteResponse = await deletePost(post?._id!);
      console.log(deleteResponse);
      if (deleteResponse?.errors) {
        Alert.alert("Error Deleting Post");
      } else {
        router.replace("/(forum)/");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error Deleting Post");
    }
  };

  if (!post && !loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Post not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (modalOpen && post) {
    if (mode === "edit") {
      return (
        <EditPostModal
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          post={post!}
        />
      );
    } else if (mode === "delete") {
      return (
        <DeletePostModal
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          onDelete={handleDeletion}
          postTitle={post.title}
        />
      );
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const timeAgo = getTimeAgo(post?.created_at || new Date().toISOString());

  if (post) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <ArrowLeft size={24} color={Colors.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton} activeOpacity={0.7}>
              <Share2 size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.authorSection}>
              {author?.avatar_url && (
                <Image
                  source={{ uri: author.avatar_url }}
                  style={styles.avatar}
                />
              )}
              <View style={styles.authorInfo}>
                <Text style={styles.authorName}>
                  {author ? `${author.username}` : "Unknown User"}
                </Text>
                <View style={styles.timeContainer}>
                  <Clock size={14} color={Colors.textLight} />
                  <Text style={styles.time}>{timeAgo}</Text>
                </View>
              </View>
            </View>

            <View style={styles.titleContainer}>
              <Text style={styles.title}>{post.title}</Text>
              {currUserId === post.author_id && (
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => {
                      setModalOpen(true);
                      setMode("edit");
                    }}
                    activeOpacity={0.7}
                  >
                    <Edit2 size={18} color={Colors.primary} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => {
                      setModalOpen(true);
                      setMode("delete");
                    }}
                    activeOpacity={0.7}
                  >
                    <Trash size={18} color={Colors.error} />
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <View style={styles.plantInfo}>
              <View style={styles.plantBadge}>
                <Text style={styles.plantName}>{post.plant_name}</Text>
              </View>
            </View>

            {post.image_urls && post.image_urls.length > 0 && (
              <View style={styles.postImageContainer}>
                {post.image_urls.map((url, index) => (
                  <Image
                    key={index}
                    source={{ uri: url }}
                    style={styles.postImage}
                    resizeMode="cover"
                  />
                ))}
              </View>
            )}

            <Text style={styles.postContent}>{post.content}</Text>

            {post.tags && post.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                <Text style={styles.tagsTitle}>Tags:</Text>
                <View style={styles.tags}>
                  {post.tags.map((tag, index) => (
                    <View key={index} style={styles.tag}>
                      <Text style={styles.tagText}>#{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.actionsContainer}>
              <View style={styles.voteContainer}>
                <TouchableOpacity
                  style={[
                    styles.voteButton,
                    styles.upvoteButton,
                    postVoteType === 1 && styles.voteButtonActive,
                  ]}
                  onPress={() => {
                    if (hasVotedPost && postVoteType === 0) {
                      handleToggleVote();
                    } else {
                      handleVote(1);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <ArrowUp
                    size={20}
                    color={
                      postVoteType === 1 ? Colors.surface : Colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.voteText,
                      postVoteType === 1 && styles.voteTextActive,
                    ]}
                  >
                    {post.upvote_count}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.voteButton,
                    styles.downvoteButton,
                    postVoteType === 0 && styles.voteButtonActiveDown,
                  ]}
                  onPress={() => {
                    if (hasVotedPost && postVoteType === 1) {
                      handleToggleVote();
                    } else {
                      handleVote(0);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <ArrowDown
                    size={20}
                    color={
                      postVoteType === 0 ? Colors.surface : Colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.voteText,
                      postVoteType === 0 && styles.voteTextActive,
                    ]}
                  >
                    {post.downvote_count}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.commentButton}
                onPress={() =>
                  router.push({
                    pathname: "/(forum)/comments/[id]",
                    params: { id: post._id },
                  })
                }
                activeOpacity={0.7}
              >
                <MessageCircle size={20} color={Colors.textSecondary} />
                <Text style={styles.commentText}>
                  {post.comment_count} comments
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  shareButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    paddingHorizontal: Spacing.md,
  },
  authorSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: Spacing.md,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  time: {
    fontSize: 14,
    color: Colors.textLight,
    marginLeft: 4,
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text,
    lineHeight: 32,
    marginRight: Spacing.sm,
  },
  titleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  plantInfo: {
    marginBottom: Spacing.md,
  },
  plantBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  plantName: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.surface,
  },
  postImage: {
    width: "48%",
    height: 180,
    borderRadius: 16,
    marginBottom: Spacing.sm,
  },
  postImageContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  postContent: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
    marginBottom: Spacing.lg,
  },
  tagsContainer: {
    marginBottom: Spacing.lg,
  },
  tagsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  tag: {
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  tagText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: "600",
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  voteContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  voteButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    marginRight: Spacing.sm,
  },
  upvoteButton: {
    backgroundColor: Colors.surfaceSecondary,
  },
  downvoteButton: {
    backgroundColor: Colors.surfaceSecondary,
  },
  voteButtonActive: {
    backgroundColor: Colors.primary,
  },
  voteButtonActiveDown: {
    backgroundColor: Colors.error,
  },
  voteText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 6,
    fontWeight: "600",
  },
  voteTextActive: {
    color: Colors.surface,
  },
  commentButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 20,
  },
  commentText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 6,
    fontWeight: "600",
  },
  viewCommentsButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
  },
  viewCommentsText: {
    fontSize: 14,
    color: Colors.surface,
    fontWeight: "700",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  errorText: {
    fontSize: 24,
    fontWeight: "600",
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: Spacing.xs,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backLink: {
    marginTop: Spacing.md,
    fontSize: 16,
    color: Colors.primary,
    fontWeight: "600",
  },
});
