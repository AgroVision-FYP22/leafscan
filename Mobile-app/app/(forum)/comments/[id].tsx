/* eslint-disable @typescript-eslint/no-unused-vars */
import CommentCard from "@/components/forum/CommentCard";
import DeleteCommentModal from "@/components/forum/modals/DeleteComment";
import EditCommentModal from "@/components/forum/modals/EditComment";
import { Colors } from "@/constants/Colors";
import { Spacing } from "@/constants/Spacing";
import {
  addComment,
  deleteComment,
  getCommentsByPostId,
} from "@/services/forum/comment";
import { getPostById } from "@/services/forum/post";
import { Comment, CommentCreateSchema, Post } from "@/types/forum";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Send } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function CommentsPage() {
  const { id } = useLocalSearchParams();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [action, setAction] = useState<"edit" | "delete" | null>(null);

  const [selectedComment, setSelectedComment] = useState<Comment | null>(null);

  const [currUserId, setCurrUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserId = async () => {
      const userId = await AsyncStorage.getItem("user_id");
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
    fetchPost(id as string);

    const fetchComments = async (postId: string) => {
      try {
        setLoading(true);
        const commentsResponse = await getCommentsByPostId(postId);
        if (commentsResponse?.errors) {
          console.error("Failed to fetch comments:", commentsResponse?.errors);
        }
        if (commentsResponse.data) {
          setComments(commentsResponse.data);
        }
      } catch (error) {
        console.error("Error fetching comments:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchComments(id as string);
  }, [id]);

  const handleSubmitComment = async () => {
    if (!newComment.trim()) {
      Alert.alert("Empty Comment", "Please write something before posting.");
      return;
    }

    setIsSubmitting(true);
    const newCommentData: CommentCreateSchema = {
      content: newComment.trim(),
      author_id: "testUser", // Replace with actual user ID from auth context
      post_id: id as string,
    };

    const commentResponse = await addComment(newCommentData);

    if (commentResponse?.errors) {
      console.error("Failed to add comment:", commentResponse?.errors);
      Alert.alert("Error", "Failed to post your comment. Please try again.");
    }
    if (commentResponse?.data) {
      setComments((prevComments) => [commentResponse.data, ...prevComments]);
      setNewComment("");
      setIsSubmitting(false);
    }
  };

  const renderComment = ({ item }: { item: Comment }) => {
    return (
      <CommentCard
        item={item}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onVote={handleVote}
      />
    );
  };

  const renderHeader = () => (
    <View style={styles.postSummary}>
      <Text style={styles.postTitle}>{post?.title}</Text>
      <Text style={styles.postPlant}>{post?.plant_name}</Text>
      <Text style={styles.commentsCount}>{comments.length} Comments</Text>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No comments yet</Text>
      <Text style={styles.emptyText}>Be the first to share your thoughts!</Text>
    </View>
  );

  const handleEdit = (editedId: string, newContent: string) => {
    setComments((prevComments) =>
      prevComments.map((comment) =>
        comment._id === editedId
          ? {
              ...comment,
              content: newContent,
            }
          : comment
      )
    );
  };

  const handleDelete = (deletedId: string) => {
    setComments(comments.filter((comment) => comment._id !== deletedId));
  };

  const handleVote = (
    commentId: string,
    oldVoteType: number,
    newVoteType: number
  ) => {
    setComments((prevComments) =>
      prevComments.map((comment) =>
        comment._id === commentId
          ? {
              ...comment,
              upvote_count:
                newVoteType === 1
                  ? Math.max(
                      comment.upvote_count + (oldVoteType === 1 ? -1 : 1),
                      0
                    )
                  : Math.max(
                      comment.upvote_count - (oldVoteType === 1 ? 1 : 0),
                      0
                    ),
              downvote_count:
                newVoteType === 0
                  ? Math.max(
                      comment.downvote_count + (oldVoteType === 0 ? -1 : 1),
                      0
                    )
                  : Math.max(
                      comment.downvote_count - (oldVoteType === 0 ? 1 : 0),
                      0
                    ),
            }
          : comment
      )
    );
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

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }
  const handleDeleteComment = async () => {
    if (!selectedComment) return;
    const deleteResponse = await deleteComment(selectedComment._id);
    if (deleteResponse?.errors) {
      console.error("Failed to delete comment:", deleteResponse?.errors);
      Alert.alert("Error", "Failed to delete the comment. Please try again.");
      return;
    }
    setComments((prevComments) =>
      prevComments.filter((c) => c._id !== selectedComment._id)
    );
    setModalOpen(false);
    setSelectedComment(null);
  };
  const onSuccess = (newContent: string) => {
    if (!selectedComment) return;
    setComments((prevComments) =>
      prevComments.map((c) =>
        c._id === selectedComment._id ? { ...c, content: newContent } : c
      )
    );
    setSelectedComment(null);
  };
  if (modalOpen) {
    if (action === "delete") {
      return (
        <DeleteCommentModal
          onClose={() => setModalOpen(false)}
          visible={modalOpen}
          onConfirm={handleDeleteComment}
          commentId={selectedComment?._id || ""}
        />
      );
    }
    if (action === "edit") {
      return (
        <EditCommentModal
          onClose={() => setModalOpen(false)}
          visible={modalOpen}
          content={selectedComment?.content || ""}
          commentId={selectedComment?._id || ""}
          onSuccess={onSuccess}
        />
      );
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoid}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <ArrowLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Comments</Text>
          <View style={styles.headerSpacer} />
        </View>

        <FlatList
          data={comments}
          renderItem={renderComment}
          keyExtractor={(item) => item._id}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            comments.length === 0 ? styles.emptyList : styles.commentsList
          }
        />

        <View style={styles.commentInputContainer}>
          <TextInput
            style={styles.commentInput}
            placeholder="Share your thoughts..."
            value={newComment}
            onChangeText={setNewComment}
            multiline
            maxLength={500}
            placeholderTextColor={Colors.textLight}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!newComment.trim() || isSubmitting) && styles.sendButtonDisabled,
            ]}
            onPress={handleSubmitComment}
            disabled={!newComment.trim() || isSubmitting}
            activeOpacity={0.7}
          >
            <Send size={20} color={Colors.surface} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  headerSpacer: {
    width: 40,
  },
  postSummary: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  postTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  postPlant: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
    marginBottom: Spacing.sm,
  },
  commentsCount: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  commentsList: {
    paddingBottom: Spacing.md,
  },
  commentCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    padding: Spacing.md,
    borderRadius: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  commentHeader: {
    marginBottom: Spacing.sm,
  },
  commentAuthor: {
    flexDirection: "row",
    alignItems: "center",
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: Spacing.sm,
  },
  commentAuthorInfo: {
    flex: 1,
  },
  commentAuthorName: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 2,
  },
  commentTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  commentTime: {
    fontSize: 12,
    color: Colors.textLight,
    marginLeft: 4,
  },
  commentContent: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  commentActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  commentVoteButton: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  commentVoteText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 4,
    fontWeight: "500",
  },
  commentInputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  commentInput: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 20,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 16,
    color: Colors.text,
    maxHeight: 100,
    marginRight: Spacing.sm,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: Colors.textLight,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  emptyList: {
    flexGrow: 1,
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
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  backLink: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: "600",
  },
  commentActionButton: {
    marginLeft: Spacing.md,
  },
  commentActionText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
  },
});
