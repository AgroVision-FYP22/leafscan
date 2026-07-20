import { Colors } from "@/constants/Colors";
import { Spacing } from "@/constants/Spacing";
import { deleteComment } from "@/services/forum/comment";
import { getAuthorDetails } from "@/services/forum/post";
import {
  addCommentVote,
  hasVotedOnComment,
  removeCommentVote,
  toggleCommentVote,
} from "@/services/forum/vote";
import { Comment } from "@/types/forum";
import { getTimeAgo } from "@/utils/time";
import { ArrowDown, ArrowUp, Clock, Edit3, Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import DeleteCommentModal from "./modals/DeleteComment";
import EditCommentModal from "./modals/EditComment";

const currUserId = "testUser";

const CommentCard = ({
  item,
  onEdit,
  onDelete,
  onVote,
}: {
  item: Comment;
  onEdit: (id: string, content: string) => void;
  onDelete: (id: string) => void;
  onVote: (commentId: string, oldVoteType: number, newVoteType: number) => void;
}) => {
  const [author, setAuthor] = useState<{
    username: string;
    avatar_url: string;
  } | null>(null);

  useEffect(() => {
    const fetchAuthor = async () => {
      try {
        const userData = await getAuthorDetails(item.author_id);
        setAuthor(userData as { username: string; avatar_url: string });
      } catch (error) {
        console.error("Error fetching author details:", error);
      }
    };
    fetchAuthor();
  }, [item]);
  const timeAgo = getTimeAgo(item.created_at);
  const [hasVotedComment, setHasVotedComment] = useState(false);
  const [commentVoteType, setCommentVoteType] = useState(0);

  useEffect(() => {
    const fetchVoteStatus = async () => {
      try {
        const res = await hasVotedOnComment(item._id);
        if (res?.errors) return;
        setHasVotedComment(res.data.voted);
        setCommentVoteType(res.data.type);
      } catch (err) {
        console.error("Error fetching vote status:", err);
      }
    };
    fetchVoteStatus();
  }, [item._id]);

  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"edit" | "delete" | null>(null);

  const handleModalOpen = (selectedMode: "edit" | "delete") => {
    setMode(selectedMode);
    setModalOpen(true);
  };

  const handleDeletion = async () => {
    try {
      const deleteResponse = await deleteComment(item._id);
      if (deleteResponse?.errors) {
        Alert.alert("Failed to delete comment. Please try again.");
        return;
      }
      onDelete(item._id);
      setModalOpen(false);
    } catch (error) {
      Alert.alert("Failed to delete comment. Please try again.");
    }
  };

  const handleCommentVote = (
    comment_id: string,
    hasVotedComment: boolean,
    vote_type?: number
  ) => {
    if (!hasVotedComment) {
      addCommentVote(comment_id, vote_type!)
        .then((response) => {
          if (!response?.errors) {
            onVote(comment_id, vote_type === 1 ? 0 : 1, vote_type!);
          }
        })
        .catch(console.error);
    } else {
      removeCommentVote(comment_id)
        .then((response) => {
          if (!response?.errors) {
            onVote(comment_id, commentVoteType, commentVoteType);
          }
        })
        .catch(console.error);
    }
  };

  const handleToggleCommentVote = async (
    comment_id: string,
    oldVoteType: number
  ) => {
    try {
      const toggleVoteData = await toggleCommentVote(comment_id);
      if (!toggleVoteData?.errors) {
        onVote(comment_id, oldVoteType, oldVoteType === 1 ? 0 : 1);
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (modalOpen) {
    if (mode === "edit") {
      return (
        <EditCommentModal
          commentId={item._id}
          content={item.content}
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          onSuccess={onEdit}
        />
      );
    } else if (mode === "delete") {
      return (
        <DeleteCommentModal
          commentId={item._id}
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          onConfirm={handleDeletion}
        />
      );
    }
  }

  return (
    <View style={styles.commentCard}>
      {/* Header */}
      <View style={styles.commentHeader}>
        <Image
          source={{ uri: author?.avatar_url }}
          style={styles.commentAvatar}
        />
        <View style={styles.commentAuthorInfo}>
          <Text style={styles.commentAuthorName}>
            {author ? `${author.username}` : "Unknown User"}
          </Text>
          <View style={styles.commentTimeContainer}>
            <Clock size={12} color={Colors.textLight} />
            <Text style={styles.commentTime}>{timeAgo}</Text>
          </View>
        </View>
      </View>

      {/* Content */}
      <Text style={styles.commentContent}>{item.content}</Text>

      {/* Actions */}
      <View style={styles.commentActions}>
        <View style={styles.voteContainer}>
          <TouchableOpacity
            style={styles.voteButton}
            onPress={() => {
              if (hasVotedComment && commentVoteType === 0) {
                handleToggleCommentVote(item._id, commentVoteType);
                setHasVotedComment(true);
                setCommentVoteType(1);
              } else {
                handleCommentVote(item._id, hasVotedComment, 1);
                setCommentVoteType(hasVotedComment ? 0 : 1);
                setHasVotedComment(!hasVotedComment);
              }
            }}
          >
            <ArrowUp size={18} color={Colors.textSecondary} />
            <Text style={styles.voteText}>{item.upvote_count}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.voteButton}
            onPress={() => {
              if (hasVotedComment && commentVoteType === 1) {
                handleToggleCommentVote(item._id, commentVoteType);
                setCommentVoteType(0);
                setHasVotedComment(true);
              } else {
                handleCommentVote(item._id, hasVotedComment, 0);
                setCommentVoteType(hasVotedComment ? 1 : 0);
                setHasVotedComment(!hasVotedComment);
              }
            }}
          >
            <ArrowDown size={18} color={Colors.textSecondary} />
            <Text style={styles.voteText}>{item.downvote_count}</Text>
          </TouchableOpacity>
        </View>

        {currUserId === item.author_id && (
          <View style={styles.actionContainer}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleModalOpen("edit")}
            >
              <Edit3 size={18} color={Colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleModalOpen("delete")}
            >
              <Trash2 size={18} color={Colors.error || Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: Spacing.sm,
  },
  commentAuthorInfo: { flex: 1 },
  commentAuthorName: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
  },
  commentTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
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
    justifyContent: "space-between",
    alignItems: "center",
  },
  voteContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  voteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  voteText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  actionContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  actionButton: {
    padding: 4,
    borderRadius: 8,
  },
});

export default CommentCard;
