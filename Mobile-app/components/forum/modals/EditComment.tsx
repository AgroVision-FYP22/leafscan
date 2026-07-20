import { updateComment } from "@/services/forum/comment";
import { Check, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const EditCommentModal = ({
  commentId,
  content,
  visible,
  onClose,
  onSuccess,
}: {
  commentId: string;
  content: string;
  visible: boolean;
  onClose: () => void;
  onSuccess: (id: string, newComment: string) => void;
}) => {
  const [editedContent, setEditedContent] = useState(content);

  useEffect(() => {
    setEditedContent(content);
  }, [content]);

  const handleSubmit = async () => {
    if (editedContent.trim().length === 0) {
      Alert.alert("Comment content cannot be empty.");
      return;
    }
    if (!commentId) {
      Alert.alert("Comment ID is missing.");
      return;
    }
    const editData = await updateComment(commentId, editedContent);
    if (editData?.errors) {
      console.error("Error updating comment:", editData?.errors);
      Alert.alert("Failed to update comment. Please try again.");
      return;
    }
    onSuccess(commentId, editedContent);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>🌿 Edit Comment</Text>

          <TextInput
            style={styles.textInput}
            value={editedContent}
            onChangeText={setEditedContent}
            multiline={true}
            placeholder="Write your thoughts..."
            placeholderTextColor="#6b8e68"
          />

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <X size={18} color="#2f4f2f" />
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveButton} onPress={handleSubmit}>
              <Check size={18} color="white" />
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 10, 0, 0.5)", // greenish overlay
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContainer: {
    backgroundColor: "#f0f9f4", // soft green card background
    padding: 20,
    borderRadius: 16,
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 15,
    textAlign: "center",
    color: "#2e7d32", // deep natural green
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#a5d6a7",
    borderRadius: 10,
    padding: 12,
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 20,
    backgroundColor: "white",
    color: "#2f4f2f",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    marginRight: 10,
    backgroundColor: "#e8f5e9", // very light green
    borderRadius: 10,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  saveButton: {
    flex: 1,
    padding: 12,
    marginLeft: 10,
    backgroundColor: "#388e3c", // bold leaf green
    borderRadius: 10,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  cancelButtonText: {
    color: "#2f4f2f",
    fontWeight: "600",
    fontSize: 15,
  },
  saveButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 15,
  },
});

export default EditCommentModal;
