import React from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface DeletePostModalProps {
  visible: boolean;
  onClose: () => void;
  onDelete: () => void;
  postTitle: string;
}

const DeletePostModal: React.FC<DeletePostModalProps> = ({
  visible,
  onClose,
  onDelete,
  postTitle,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Delete Post</Text>
          <Text style={styles.message}>
            {`Are you sure you want to delete the post "${postTitle}"? This action cannot be undone.`}
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
              <Text style={styles.deleteButtonText}>Delete</Text>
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
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    maxWidth: 300,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
    color: "#666",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    marginRight: 10,
    backgroundColor: "#f0f0f0",
    borderRadius: 5,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    color: "#333",
  },
  deleteButton: {
    flex: 1,
    padding: 12,
    backgroundColor: "#ff4444",
    borderRadius: 5,
    alignItems: "center",
  },
  deleteButtonText: {
    fontSize: 16,
    color: "white",
    fontWeight: "bold",
  },
});

export default DeletePostModal;
