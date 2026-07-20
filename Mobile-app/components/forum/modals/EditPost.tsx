/* eslint-disable @typescript-eslint/no-unused-vars */
import { Spacing } from "@/constants/Spacing";
import {
  deletePostImages,
  updatePost,
  uploadPostImages,
} from "@/services/forum/post";
import { Post } from "@/types/forum";
import * as ImagePicker from "expo-image-picker";
import { CameraIcon, Edit3, Plus, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "react-native/Libraries/NewAppScreen";

const EditPostModal = ({
  post,
  visible,
  onClose,
}: {
  post: Post;
  visible: boolean;
  onClose: () => void;
}) => {
  const [form, setForm] = useState<Post | null>(null);
  const [currentTag, setCurrentTag] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [deletedUrls, setDeletedUrls] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<any[]>([]);

  const handleInputChange = (field: any, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value } as Post));
  };

  const handleAddTag = () => {
    const tag = currentTag.trim().toLowerCase();
    if (tag && !form?.tags?.includes(tag)) {
      setForm(
        (prev) => ({ ...prev, tags: [...(prev?.tags || []), tag] } as Post)
      );
      setCurrentTag("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setForm(
      (prev) =>
        ({
          ...prev,
          tags: prev?.tags?.filter((tag) => tag !== tagToRemove),
        } as Post)
    );
  };

  const handleDeleteImage = (imageUrl: string) => {
    setForm(
      (prev) =>
        ({
          ...prev,
          image_urls: prev?.image_urls?.filter((url) => url !== imageUrl),
        } as Post)
    );
    setDeletedUrls((prev) => [...prev, imageUrl]);
  };

  interface ImageUploadEvent {
    target: {
      files: FileList | null;
      value: string;
    };
  }

  const handleImageUpload = (e: ImageUploadEvent) => {
    const files = Array.from(e.target.files || []);
    const totalImages = form?.image_urls?.length || 0 + newImages.length;
    const availableSlots = 5 - totalImages;

    if (availableSlots <= 0) {
      alert("Maximum 5 images allowed");
      return;
    }

    const filesToAdd = files.slice(0, availableSlots);
    setNewImages((prev) => [...prev, ...filesToAdd]);

    // Clear the input
    e.target.value = "";
  };

  const handleRemoveNewImage = (index: any) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const getTotalImageCount = () => {
    return form?.image_urls?.length
      ? form?.image_urls?.length + newImages.length
      : newImages.length;
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      if (!form?.title || !form?.content) {
        //toast.error("Title and content are required");
        return;
      }
      if (!form?.plant_name) {
        ////toast.error("Plant name is required");
        return;
      }
      if (deletedUrls.length > 0) {
        console.log("Deleting images:", deletedUrls);
        await deletePostImages(deletedUrls);
      }
      let postData = form;
      if (newImages.length > 0) {
        const uploadedImages = await uploadPostImages(newImages);
        postData = {
          ...postData,
          image_urls: form?.image_urls
            ? [...form?.image_urls, ...(uploadedImages || [])]
            : [...(uploadedImages || [])],
        };
      }

      const updateResponse = await updatePost(post._id, postData);
      if (updateResponse?.errors) {
        console.error("Error updating post:", updateResponse?.errors);
        ////toast.error(updateResponse?.errors || "Failed to update post");
        return;
      }
      if (updateResponse?.data) {
        ////toast.success("Post updated successfully!");
        onClose();
        // window.location.reload(); // Reload to reflect changes
      }
    } catch (error) {
      console.error("Error saving post:", error);
      ////toast.error("Failed to save post");
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (post) {
      setForm(post);
    }
  }, [post]);

  return (
    <View style={styles.overlay}>
      {/* Backdrop */}
      <TouchableOpacity
        style={styles.backdrop}
        onPress={onClose}
        disabled={isSaving}
      />

      {/* Modal */}
      <View style={styles.modalContainer}>
        <View style={styles.modalBox}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <View style={styles.headerIconBox}>
                {/* Replace with your Edit3 icon */}
                <Edit3 width={24} height={24} color="#16a34a" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Edit Post</Text>
                <Text style={styles.headerSubtitle}>
                  Update your community post
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              disabled={isSaving}
              style={styles.closeButton}
            >
              <X width={24} height={24} color="#4b5563" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView
            style={styles.content}
            contentContainerStyle={{ paddingBottom: 24 }}
          >
            {/* Title */}
            <View style={styles.field}>
              <Text style={styles.label}>
                Title <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                value={form?.title}
                onChangeText={(val) => handleInputChange("title", val)}
                placeholder="Update your title"
                style={styles.input}
                editable={!isSaving}
              />
            </View>

            {/* Plant Name */}
            <View style={styles.field}>
              <Text style={styles.label}>Plant Name</Text>
              <TextInput
                value={form?.plant_name}
                onChangeText={(val) => handleInputChange("plant_name", val)}
                placeholder="e.g., Snake Plant, Monstera"
                style={styles.input}
                editable={!isSaving}
              />
            </View>

            {/* Content */}
            <View style={styles.field}>
              <Text style={styles.label}>
                Content <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                value={form?.content}
                onChangeText={(val) => handleInputChange("content", val)}
                placeholder="Update your content..."
                style={[styles.input, styles.textarea]}
                editable={!isSaving}
                multiline
              />
              <Text style={styles.hint}>
                💡 Be specific and detailed to get the best help from the
                community.
              </Text>
            </View>

            {/* Images */}
            <View style={styles.field}>
              <Text style={styles.label}>
                Images ({getTotalImageCount()}/5)
              </Text>

              {/* Existing Images */}
              {form?.image_urls?.length! > 0 && (
                <View style={{ marginTop: 8 }}>
                  <Text style={styles.subLabel}>Current Images</Text>
                  <View style={styles.imageGrid}>
                    {form?.image_urls?.map((imageUrl, index) => (
                      <View key={index} style={styles.imageWrapper}>
                        <Image
                          source={{ uri: imageUrl }}
                          style={styles.image}
                        />
                        <TouchableOpacity
                          onPress={() => handleDeleteImage(imageUrl)}
                          disabled={isSaving}
                          style={styles.removeImageButton}
                        >
                          <X width={16} height={16} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              <View style={styles.inputGroup}>
                <TouchableOpacity
                  style={styles.photoButton}
                  onPress={() => {
                    Alert.alert(
                      "Add Photo",
                      "Choose how you'd like to add photos",
                      [
                        {
                          text: "Camera",
                          onPress: async () => {
                            try {
                              const { status } =
                                await ImagePicker.requestCameraPermissionsAsync();
                              if (status === "granted") {
                                const result =
                                  await ImagePicker.launchCameraAsync({
                                    mediaTypes:
                                      ImagePicker.MediaTypeOptions.Images,
                                    allowsEditing: true,
                                    aspect: [4, 3],
                                    quality: 0.8,
                                  });

                                if (!result.canceled && result.assets[0]) {
                                  setNewImages((prev) => {
                                    const updatedImages = [
                                      ...prev,
                                      result.assets[0],
                                    ].slice(0, 5);
                                    return updatedImages;
                                  });
                                }
                              } else {
                                Alert.alert(
                                  "Permission Required",
                                  "Camera permission is needed to take photos."
                                );
                              }
                            } catch (error) {
                              console.error("Camera error:", error);
                              Alert.alert("Error", "Failed to open camera");
                            }
                          },
                        },
                        {
                          text: "Gallery",
                          onPress: async () => {
                            try {
                              const { status } =
                                await ImagePicker.requestMediaLibraryPermissionsAsync();
                              if (status === "granted") {
                                const result =
                                  await ImagePicker.launchImageLibraryAsync({
                                    mediaTypes:
                                      ImagePicker.MediaTypeOptions.Images,
                                    allowsEditing: true,
                                    aspect: [4, 3],
                                    quality: 0.8,
                                    allowsMultipleSelection: true,
                                    selectionLimit: 5 - getTotalImageCount(),
                                  });

                                if (
                                  !result.canceled &&
                                  result.assets.length > 0
                                ) {
                                  setNewImages((prev) => {
                                    const updatedImages = [
                                      ...prev,
                                      ...result.assets,
                                    ].slice(0, 5);
                                    return updatedImages;
                                  });
                                }
                              } else {
                                Alert.alert(
                                  "Permission Required",
                                  "Gallery permission is needed to select photos."
                                );
                              }
                            } catch (error) {
                              console.error("Gallery error:", error);
                              Alert.alert("Error", "Failed to open gallery");
                            }
                          },
                        },
                        {
                          text: "Cancel",
                          style: "cancel",
                        },
                      ]
                    );
                  }}
                >
                  <CameraIcon size={20} color={Colors.primary} />
                  <Text style={styles.photoButtonText}>
                    Add Photos ({newImages.length}/
                    {5 - (post.image_urls?.length || 0)})
                  </Text>
                </TouchableOpacity>
              </View>

              {/* New Images */}
              {newImages.length > 0 && (
                <View style={{ marginTop: 8 }}>
                  <Text style={styles.subLabel}>New Images</Text>
                  <View style={styles.imageGrid}>
                    {newImages.map((file, index) => (
                      <View key={index} style={styles.imageWrapper}>
                        <Image
                          source={{ uri: file.uri }}
                          style={styles.image}
                        />
                        <TouchableOpacity
                          onPress={() => handleRemoveNewImage(index)}
                          disabled={isSaving}
                          style={styles.removeImageButton}
                        >
                          <X width={16} height={16} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </View>
              )}
              <Text style={styles.hint}>
                You can add up to {5 - (post.image_urls?.length || 0)} more
                photos.
              </Text>
            </View>

            {/* Tags */}
            <View style={styles.field}>
              <Text style={styles.label}>Tags</Text>
              <View style={styles.tagInputRow}>
                <TextInput
                  value={currentTag}
                  onChangeText={(val) => setCurrentTag(val)}
                  placeholder="e.g., watering, insects, diseases"
                  style={styles.input}
                  editable={!isSaving}
                  onSubmitEditing={handleAddTag}
                />
                <TouchableOpacity
                  onPress={handleAddTag}
                  disabled={!currentTag.trim() || isSaving}
                  style={styles.addTagButton}
                >
                  <Plus width={16} height={16} color="#fff" />
                </TouchableOpacity>
              </View>

              {form?.tags?.length! > 0 && (
                <View style={styles.tagList}>
                  {form?.tags?.map((tag) => (
                    <View key={tag} style={styles.tag}>
                      <Text style={styles.tagText}>#{tag}</Text>
                      <TouchableOpacity
                        onPress={() => handleRemoveTag(tag)}
                        disabled={isSaving}
                        style={styles.removeTagButton}
                      >
                        <X width={12} height={12} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
              <Text style={styles.hint}>
                Press Enter or click Add to add a tag.
              </Text>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity
              onPress={onClose}
              disabled={isSaving}
              style={[styles.footerButton, styles.cancelButton]}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              disabled={isSaving}
              style={[styles.footerButton, styles.saveButton]}
            >
              {isSaving ? (
                <Text style={styles.saveText}>Saving...</Text>
              ) : (
                <Text style={styles.saveText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Loading Overlay */}
      {isSaving && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="small" color="#16a34a" />
          <Text style={styles.loadingText}>Updating your post...</Text>
        </View>
      )}
    </View>
  );
};

export default EditPostModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  backdrop: { ...StyleSheet.absoluteFillObject },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
    width: "100%",
  },
  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#ecfdf5",
  },
  headerContent: { flexDirection: "row", alignItems: "center" },
  headerIconBox: {
    width: 48,
    height: 48,
    backgroundColor: "#bbf7d0",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#111827" },
  headerSubtitle: { fontSize: 14, color: "#047857" },
  closeButton: { padding: 8 },
  content: { padding: 16 },
  field: { marginBottom: 20 },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  required: { color: "#ef4444" },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: "#111827",
  },
  textarea: { height: 120, textAlignVertical: "top" },
  hint: { fontSize: 12, color: "#047857", marginTop: 6 },
  subLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#4b5563",
    marginBottom: 6,
  },
  imageGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  imageWrapper: { position: "relative", margin: 4 },
  image: { width: 80, height: 80, borderRadius: 12 },
  removeImageButton: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: "#ef4444",
    padding: 4,
    borderRadius: 9999,
  },
  photoButton: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: "dashed",
  },
  photoButtonText: {
    fontSize: 15,
    color: Colors.primary,
    fontWeight: "600",
    marginLeft: Spacing.sm,
  },
  tagInputRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  addTagButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#16a34a",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addTagButtonText: { color: "#fff", fontWeight: "600", marginLeft: 4 },
  tagList: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dbeafe",
    borderColor: "#bfdbfe",
    borderWidth: 1,
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    margin: 4,
  },
  tagText: { fontSize: 13, color: "#065f46", fontWeight: "500" },
  removeTagButton: { marginLeft: 6 },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
  },
  footerButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  cancelButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  cancelText: { color: "#374151", fontWeight: "500" },
  saveButton: { backgroundColor: "#16a34a" },
  saveText: { color: "#fff", fontWeight: "600" },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.5)",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  loadingText: { marginLeft: 8, color: "#374151", fontWeight: "500" },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  imagePreview: {
    width: 80,
    height: 80,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginRight: Spacing.sm,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    position: "relative",
  },
  helper: {
    fontSize: 13,
    color: Colors.textLight,
    marginTop: 4,
    lineHeight: 18,
  },
});
