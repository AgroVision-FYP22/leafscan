import { BACKEND_URL } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { Camera, Shield, Sparkles, Upload, Zap } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const IMAGE_UPLOAD_SERVICE_URL = `${BACKEND_URL}/upload`;

export default function DiagnosisScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Pick from gallery
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  // Capture photo
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission required", "Camera permission is needed.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  // Upload to backend
  const uploadImage = async () => {
    if (!image) {
      Alert.alert("No image selected", "Please select or capture an image first.");
      return;
    }
    setLoading(true);
    try {
      // Get location
      let locationData = null;
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        const loc = await Location.getCurrentPositionAsync({});
        locationData = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        };
      }

      const token = await AsyncStorage.getItem("token");

      const formData = new FormData();
      formData.append("file", {
        uri: image,
        type: "image/jpeg",
        name: "plant.jpg",
      } as any);

      if (locationData) {
        formData.append("latitude", locationData.latitude.toString());
        formData.append("longitude", locationData.longitude.toString());
      }

      const response = await fetch(`${IMAGE_UPLOAD_SERVICE_URL}/api/v1/upload`, {
        method: "POST",
        headers: {
          "Content-Type": "multipart/form-data",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const result = await response.json();

      router.push({
        pathname: "/(diagnosis)/prediction",
        params: { data: JSON.stringify(result) },
      });
    } catch (err: any) {
      Alert.alert("Upload failed", err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero Section */}
      <View style={styles.heroContainer}>
        <View style={styles.heroIcon}>
          <Camera size={40} color="#16a34a" />
        </View>
        <Text style={styles.heroTitle}>
          <Text style={styles.heroTitleGradient}>AI-Powered{"\n"}</Text>
          Plant Disease Diagnosis
        </Text>
        <Text style={styles.heroSubtitle}>
          Get instant, accurate disease detection for your plants using advanced AI.
          Simply upload a photo and receive detailed analysis with treatment recommendations.
        </Text>

        {/* Feature Pills */}
        <View style={styles.featurePills}>
          <View style={styles.featurePill}>
            <Sparkles size={16} color="#16a34a" />
            <Text style={styles.pillText}>AI-Powered</Text>
          </View>
          <View style={styles.featurePill}>
            <Zap size={16} color="#16a34a" />
            <Text style={styles.pillText}>Instant Results</Text>
          </View>
          <View style={styles.featurePill}>
            <Shield size={16} color="#16a34a" />
            <Text style={styles.pillText}>99% Accurate</Text>
          </View>
        </View>
      </View>

      {/* Steps */}
      <View style={styles.stepsContainer}>
        {[
          {
            id: 1,
            title: "Capture Image",
            text: "Take a clear photo of the affected plant leaf in good lighting",
          },
          {
            id: 2,
            title: "Upload & Analyze",
            text: "Our AI will analyze the image and identify potential diseases",
          },
          {
            id: 3,
            title: "Get Results",
            text: "Receive detailed diagnosis with treatment recommendations",
          },
        ].map((step) => (
          <View key={step.id} style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{step.id}</Text>
            </View>
            <Text style={styles.stepTitle}>{step.title}</Text>
            <Text style={styles.stepText}>{step.text}</Text>
          </View>
        ))}
      </View>

      {/* Upload Section */}
      <View style={styles.uploadCard}>
        <View style={styles.uploadHeader}>
          <Text style={styles.uploadTitle}>Upload Your Plant Image</Text>
          <Text style={styles.uploadSubtitle}>
            For best results, ensure the leaf fills most of the frame and is well-lit
          </Text>
        </View>

        <View style={styles.uploadBody}>
          {!image ? (
            <>
              <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
                <Upload size={36} color="#16a34a" />
                <Text style={styles.uploadText}>Tap to upload plant image</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cameraButton} onPress={takePhoto}>
                <Camera size={20} color="#fff" />
                <Text style={styles.cameraButtonText}>Capture Photo</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Image source={{ uri: image }} style={styles.previewImage} />
              <TouchableOpacity onPress={() => setImage(null)}>
                <Text style={styles.changeImage}>Upload different image</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={loading}
                onPress={uploadImage}
                style={[styles.analyzeButton, loading && { backgroundColor: "#9ca3af" }]}
              >
                {loading ? (
                  <>
                    <ActivityIndicator color="#fff" style={{ marginRight: 8 }} />
                    <Text style={styles.analyzeText}>Analyzing...</Text>
                  </>
                ) : (
                  <>
                    <Upload size={18} color="#fff" style={{ marginRight: 8 }} />
                    <Text style={styles.analyzeText}>Analyze Plant Disease</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    backgroundColor: "#f0fdf4",
    padding: 16,
    paddingBottom: 60,
  },
  heroContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#dcfce7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    color: "#111827",
  },
  heroTitleGradient: {
    color: "#16a34a",
  },
  heroSubtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#4b5563",
    marginTop: 8,
    marginBottom: 16,
  },
  featurePills: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  featurePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 50,
    paddingHorizontal: 12,
    paddingVertical: 6,
    margin: 4,
    borderColor: "#bbf7d0",
    borderWidth: 1,
    elevation: 1,
  },
  pillText: {
    fontSize: 13,
    color: "#374151",
    marginLeft: 4,
  },
  stepsContainer: {
    flexDirection: "column",
    gap: 12,
    marginBottom: 24,
  },
  stepCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#dcfce7",
    elevation: 3,
  },
  stepNumber: {
    width: 40,
    height: 40,
    backgroundColor: "#dcfce7",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  stepNumberText: {
    color: "#16a34a",
    fontWeight: "bold",
    fontSize: 16,
  },
  stepTitle: {
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  stepText: {
    textAlign: "center",
    color: "#6b7280",
    fontSize: 13,
  },
  uploadCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    overflow: "hidden",
  },
  uploadHeader: {
    backgroundColor: "#16a34a",
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  uploadTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  uploadSubtitle: {
    color: "#d1fae5",
    textAlign: "center",
    fontSize: 13,
    marginTop: 4,
  },
  uploadBody: {
    padding: 20,
    alignItems: "center",
  },
  uploadBox: {
    borderWidth: 2,
    borderColor: "#9ca3af",
    borderStyle: "dashed",
    borderRadius: 16,
    paddingVertical: 40,
    alignItems: "center",
    backgroundColor: "#f9fafb",
    width: "100%",
    marginBottom: 16,
  },
  uploadText: {
    marginTop: 8,
    color: "#4b5563",
    fontWeight: "500",
  },
  cameraButton: {
    flexDirection: "row",
    backgroundColor: "#16a34a",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  cameraButtonText: {
    color: "#fff",
    fontWeight: "600",
    marginLeft: 6,
  },
  previewImage: {
    width: "100%",
    height: 200,
    borderRadius: 16,
    marginBottom: 10,
  },
  changeImage: {
    color: "#6b7280",
    textDecorationLine: "underline",
    marginBottom: 10,
  },
  analyzeButton: {
    backgroundColor: "#16a34a",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    paddingVertical: 14,
    width: "100%",
  },
  analyzeText: {
    color: "#fff",
    fontWeight: "600",
  },
});
