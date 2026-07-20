import { Feather, Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import axios from "axios";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
 const router = useRouter();

interface Disease {
  _id: string;
  disease_id: string;
  disease_name: string;
  plant_name: string;
  description: string;
  diseased_img: string;
  healthy_img: string;
  symptoms?: string;
  causes?: string;
  spread_mechanisms?: string;
  care_advices?: string;
}


const DiseaseData = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlant, setSelectedPlant] = useState("all");
  const [selectedDisease, setSelectedDisease] = useState<Disease | null>(null);
  const [diseaseData, setDiseaseData] = useState<{
    items: Disease[];
    total: number;
  }>({
    items: [],
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const PREDICTION_URL = `${
    Constants.expoConfig?.extra?.backendUrl || process.env.BACKEND_URL
  }/prediction`;

  // Fetch diseases from backend
  useEffect(() => {
    fetchDiseases();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDiseases = async () => {
    try {
      setLoading(true);
      setError(null);
      const authDataStr = await AsyncStorage.getItem(
        "sb-pxscukkdtytvjvfookbm-auth-token"
      );
      const authData = authDataStr ? JSON.parse(authDataStr) : {};
      const token = authData?.access_token || "";
      const res = await axios.get(
        `${PREDICTION_URL}/api/v1/diseases?limit=40&skip=0&include_count=true`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setDiseaseData(res.data);
    } catch (err: any) {
      setError(err.message);
      console.log("Error fetching diseases:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch detailed disease data
  const fetchDiseaseDetail = async (diseaseId: string) => {
    try {
      const authDataStr = await AsyncStorage.getItem(
        "sb-pxscukkdtytvjvfookbm-auth-token"
      );
      const authData = authDataStr ? JSON.parse(authDataStr) : {};
      const token = authData?.access_token || "";

      setDetailLoading(true);
      setDetailError(null);
      const res = await axios.get(
        `${PREDICTION_URL}/api/v1/diseases/${diseaseId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setSelectedDisease(res.data);
    } catch (err: any) {
      setDetailError(err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  const uniquePlants = useMemo(() => {
    const plants = diseaseData.items.map((item) => item.plant_name);
    return [...new Set(plants)].sort();
  }, [diseaseData]);

  const filteredDiseases = useMemo(() => {
    return diseaseData.items.filter((disease) => {
      const matchesSearch =
        disease.disease_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        disease.plant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        disease.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesPlant =
        selectedPlant === "all" || disease.plant_name === selectedPlant;

      return matchesSearch && matchesPlant;
    });
  }, [searchTerm, selectedPlant, diseaseData]);

  const truncateText = (text: string, maxLength = 150) => {
    if (!text) return "";
    return text.length <= maxLength
      ? text
      : text.substring(0, maxLength) + "...";
  };

  const formatTextWithBullets = (text: string) => {
    if (!text) return null;
    return text
      .split("\n")
      .map((line, index) => {
        if (line.trim() === "") return null;

        if (line.trim().endsWith(":") && !line.includes(".")) {
          return (
            <Text key={index} style={styles.bulletHeader}>
              {line.trim()}
            </Text>
          );
        }

        const isBullet =
          line.trim().startsWith("-") || line.trim().startsWith("•");
        return (
          <View key={index} style={styles.bulletContainer}>
            {isBullet ? (
              <>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={styles.bulletText}>
                  {line.replace(/^[-•]\s*/, "")}
                </Text>
              </>
            ) : (
              <Text style={styles.bulletText}>{line.trim()}</Text>
            )}
          </View>
        );
      })
      .filter(Boolean);
  };

  const handleDiseaseClick = (disease: Disease) => {
    fetchDiseaseDetail(disease.disease_id);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchDiseases();
  };

  // Loading state
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#10b981" />
        <Text style={styles.loadingText}>Loading diseases...</Text>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle" size={48} color="#ef4444" />
        <Text style={styles.errorText}>Failed to load data: {error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchDiseases}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Disease detail loading
  if (detailLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#10b981" />
        <Text style={styles.loadingText}>Loading disease details...</Text>
      </View>
    );
  }

  // Disease detail view
  if (selectedDisease) {
    if (detailError) {
      return (
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.detailHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setSelectedDisease(null)}
            >
              <Ionicons name="close" size={24} color="#111827" />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
              <Ionicons name="leaf" size={24} color="#10b981" />
              <Text style={styles.headerTitle}>Plant Disease Database</Text>
            </View>
          </View>

          <View style={styles.centerContainer}>
            <Ionicons name="alert-circle" size={48} color="#ef4444" />
            <Text style={styles.errorText}>
              Failed to load disease details: {detailError}
            </Text>
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.retryButton, { marginRight: 8 }]}
                onPress={() =>
                  fetchDiseaseDetail(selectedDisease.disease_id || "D002")
                }
              >
                <Text style={styles.retryButtonText}>Try Again</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.retryButton, styles.goBackButton]}
                onPress={() => setSelectedDisease(null)}
              >
                <Text style={styles.retryButtonText}>Go Back</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.detailHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setSelectedDisease(null)}
          >
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Ionicons name="leaf" size={24} color="#10b981" />
            <Text style={styles.headerTitle}>Disease Details</Text>
          </View>
        </View>

        <ScrollView style={styles.scrollView}>
          {/* Disease Header Card */}
          <View style={styles.diseaseHeaderCard}>
            <View style={styles.diseaseHeaderGradient}>
              <Text style={styles.diseaseHeaderTitle}>
                {selectedDisease.disease_name}
              </Text>
              <Text style={styles.diseaseHeaderSubtitle}>
                Affects: {selectedDisease.plant_name}
              </Text>
              <Text style={styles.diseaseHeaderId}>
                Disease ID: {selectedDisease.disease_id}
              </Text>
              <View style={styles.plantBadge}>
                <Text style={styles.plantBadgeText}>
                  {selectedDisease.plant_name}
                </Text>
              </View>
            </View>
            <View style={styles.descriptionContainer}>
              <Text style={styles.description}>
                {selectedDisease.description}
              </Text>
            </View>
          </View>

          {/* Image Comparison */}
          <View style={styles.imageComparisonContainer}>
            <View style={styles.imageCard}>
              <View
                style={[styles.imageCardHeader, { backgroundColor: "#d1fae5" }]}
              >
                <Ionicons name="eye" size={20} color="#10b981" />
                <Text style={styles.imageCardHeaderText}>Healthy Leaf</Text>
              </View>
              <Image
                source={{ uri: selectedDisease.healthy_img }}
                style={styles.diseaseImage}
                resizeMode="cover"
              />
              <Text style={styles.imageCaption}>
                Normal, healthy appearance
              </Text>
            </View>

            <View style={styles.imageCard}>
              <View
                style={[styles.imageCardHeader, { backgroundColor: "#fee2e2" }]}
              >
                <Ionicons name="warning" size={20} color="#ef4444" />
                <Text style={styles.imageCardHeaderText}>Diseased Leaf</Text>
              </View>
              <Image
                source={{ uri: selectedDisease.diseased_img }}
                style={styles.diseaseImage}
                resizeMode="cover"
              />
              <Text style={styles.imageCaption}>
                Showing symptoms of {selectedDisease.disease_name}
              </Text>
            </View>
          </View>

          {/* Information Cards */}
          <View style={styles.infoCardsContainer}>
            {/* Symptoms */}
            {selectedDisease.symptoms && (
              <View style={styles.infoCard}>
                <View
                  style={[
                    styles.infoCardHeader,
                    { backgroundColor: "#fef2f2" },
                  ]}
                >
                  <Ionicons name="medkit" size={20} color="#ef4444" />
                  <Text style={styles.infoCardTitle}>Symptoms</Text>
                </View>
                <View style={styles.infoCardContent}>
                  {formatTextWithBullets(selectedDisease.symptoms)}
                </View>
              </View>
            )}

            {/* Causes */}
            {selectedDisease.causes && (
              <View style={styles.infoCard}>
                <View
                  style={[
                    styles.infoCardHeader,
                    { backgroundColor: "#fff7ed" },
                  ]}
                >
                  <Ionicons name="flash" size={20} color="#f97316" />
                  <Text style={styles.infoCardTitle}>Causes</Text>
                </View>
                <View style={styles.infoCardContent}>
                  {formatTextWithBullets(selectedDisease.causes)}
                </View>
              </View>
            )}

            {/* Spread Mechanisms */}
            {selectedDisease.spread_mechanisms && (
              <View style={styles.infoCard}>
                <View
                  style={[
                    styles.infoCardHeader,
                    { backgroundColor: "#fefce8" },
                  ]}
                >
                  <Feather name="wind" size={20} color="#eab308" />
                  <Text style={styles.infoCardTitle}>Spread Mechanisms</Text>
                </View>
                <View style={styles.infoCardContent}>
                  {formatTextWithBullets(selectedDisease.spread_mechanisms)}
                </View>
              </View>
            )}

            {/* Care Advice */}
            {selectedDisease.care_advices && (
              <View style={styles.infoCard}>
                <View
                  style={[
                    styles.infoCardHeader,
                    { backgroundColor: "#f0fdf4" },
                  ]}
                >
                  <Ionicons
                    name="information-circle"
                    size={20}
                    color="#10b981"
                  />
                  <Text style={styles.infoCardTitle}>Care Advice</Text>
                </View>
                <View style={styles.infoCardContent}>
                  {formatTextWithBullets(selectedDisease.care_advices)}
                </View>
              </View>
            )}
          </View>

          {/* Back Button */}
          <TouchableOpacity
            style={styles.backToListButton}
            onPress={() => setSelectedDisease(null)}
          >
            <Text style={styles.backToListButtonText}>
              Back to Disease List
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  // Main list view
  return (
    <View style={styles.container}>
      <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={30} color="#043D09" />
          </TouchableOpacity>
      {/* Header */}
      <View style={styles.mainHeader}>
        
        <View style={styles.iconContainer}>
          <Ionicons name="leaf" size={32} color="#10b981" />
        </View>
        <Text style={styles.mainTitle}>Plant Disease Database</Text>
        <Text style={styles.mainSubtitle}>
          Explore our comprehensive database of plant diseases. Learn about
          symptoms, causes, and treatment options for various crop diseases.
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Search and Filters */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons
              name="search"
              size={20}
              color="#9ca3af"
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search diseases or plants..."
              value={searchTerm}
              onChangeText={setSearchTerm}
              placeholderTextColor="#9ca3af"
            />
          </View>

          {/* Plant filter */}
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedPlant}
              onValueChange={(itemValue) => setSelectedPlant(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="All Plants" value="all" />
              {uniquePlants.map((plant) => (
                <Picker.Item key={plant} label={plant} value={plant} />
              ))}
            </Picker>
          </View>

          <View style={styles.resultsContainer}>
            <Text style={styles.resultsText}>
              <Text style={styles.resultsNumber}>
                {filteredDiseases.length}
              </Text>{" "}
              results
            </Text>
          </View>
        </View>

        {/* Disease Cards */}
        <View style={styles.cardsContainer}>
          {filteredDiseases.map((disease) => (
            <TouchableOpacity
              key={disease._id}
              style={styles.diseaseCard}
              onPress={() => handleDiseaseClick(disease)}
              activeOpacity={0.7}
            >
              <View style={styles.cardImageContainer}>
                <Image
                  source={{ uri: disease.diseased_img }}
                  style={styles.cardImage}
                  resizeMode="cover"
                />
                <View style={styles.plantTag}>
                  <Text style={styles.plantTagText}>{disease.plant_name}</Text>
                </View>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{disease.disease_name}</Text>
                <Text style={styles.cardAffects}>
                  Affects: {disease.plant_name}
                </Text>
                <Text style={styles.cardDescription}>
                  {truncateText(disease.description)}
                </Text>
                <View style={styles.learnMoreContainer}>
                  <Text style={styles.learnMoreText}>Learn more</Text>
                  <Ionicons name="chevron-forward" size={16} color="#10b981" />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* No Results */}
        {filteredDiseases.length === 0 && (
          <View style={styles.noResultsContainer}>
            <View style={styles.noResultsIconContainer}>
              <Ionicons name="search" size={40} color="#9ca3af" />
            </View>
            <Text style={styles.noResultsTitle}>No diseases found</Text>
            <Text style={styles.noResultsText}>
              Try adjusting your search terms or filters
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
    marginTop:-50,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  scrollView: {
    flex: 1,
  },

  // Loading & Error States
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#6b7280",
  },
  errorText: {
    marginTop: 16,
    marginBottom: 16,
    fontSize: 16,
    color: "#ef4444",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#ef4444",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  goBackButton: {
    backgroundColor: "#6b7280",
  },
  buttonRow: {
    flexDirection: "row",
    marginTop: 8,
  },

  // Main Header
  mainHeader: {
    backgroundColor: "#ffffff",
    paddingTop: Platform.OS === "ios" ? 60 : 20,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#d1fae5",
    alignItems: "center",
  },
  iconContainer: {
    backgroundColor: "#d1fae5",
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
    textAlign: "center",
  },
  mainSubtitle: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 24,
  },

  // Detail Header
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    paddingTop: Platform.OS === "ios" ? 60 : 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#d1fae5",
  },
  backButton: {
    marginLeft:20,
    marginBottom: -50,
    marginTop:100,
    zIndex: 10,
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginLeft: 8,
  },

  // Search Container
  searchContainer: {
    backgroundColor: "#ffffff",
    margin: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
    backgroundColor: "#ffffff",
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: "#111827",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    marginBottom: 12,
    overflow: "hidden",
  },
  picker: {
    height: 48,
  },
  resultsContainer: {
    backgroundColor: "#f9fafb",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  resultsText: {
    fontSize: 16,
    color: "#6b7280",
  },
  resultsNumber: {
    fontWeight: "600",
  },

  // Disease Cards
  cardsContainer: {
    paddingHorizontal: 16,
  },
  diseaseCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: "hidden",
  },
  cardImageContainer: {
    position: "relative",
    height: 192,
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  plantTag: {
    position: "absolute",
    top: 16,
    right: 16,
    backgroundColor: "#ef4444",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  plantTagText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
  },
  cardContent: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
  },
  cardAffects: {
    fontSize: 14,
    fontWeight: "600",
    color: "#10b981",
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: "#6b7280",
    lineHeight: 20,
    marginBottom: 12,
  },
  learnMoreContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  learnMoreText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#10b981",
    marginRight: 4,
  },

  // No Results
  noResultsContainer: {
    alignItems: "center",
    paddingVertical: 48,
    paddingHorizontal: 20,
    backgroundColor: "#ffffff",
    margin: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  noResultsIconContainer: {
    backgroundColor: "#f3f4f6",
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  noResultsTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 8,
  },
  noResultsText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
  },

  // Disease Detail
  diseaseHeaderCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    margin: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  diseaseHeaderGradient: {
    backgroundColor: "#10b981",
    padding: 24,
  },
  diseaseHeaderTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 8,
  },
  diseaseHeaderSubtitle: {
    fontSize: 18,
    color: "#d1fae5",
    marginBottom: 4,
  },
  diseaseHeaderId: {
    fontSize: 14,
    color: "#d1fae5",
    marginBottom: 12,
  },
  plantBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    alignSelf: "flex-start",
  },
  plantBadgeText: {
    color: "#ffffff",
    fontWeight: "600",
  },
  descriptionContainer: {
    padding: 24,
  },
  description: {
    fontSize: 16,
    color: "#374151",
    lineHeight: 24,
  },

  // Image Comparison
  imageComparisonContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  imageCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  imageCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  imageCardHeaderText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginLeft: 8,
  },
  diseaseImage: {
    width: "100%",
    height: 256,
  },
  imageCaption: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    padding: 16,
  },

  // Info Cards
  infoCardsContainer: {
    paddingHorizontal: 16,
  },
  infoCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  infoCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  infoCardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    marginLeft: 8,
  },
  infoCardContent: {
    padding: 16,
  },
  bulletHeader: {
    fontWeight: "600",
    color: "#1f2937",
    fontSize: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  bulletContainer: {
    flexDirection: "row",
    marginBottom: 8,
    paddingLeft: 16,
  },
  bulletPoint: {
    color: "#10b981",
    marginRight: 8,
    fontSize: 16,
    marginTop: 4,
  },
  bulletText: {
    flex: 1,
    color: "#374151",
    fontSize: 14,
    lineHeight: 20,
  },

  // Back to List Button
  backToListButton: {
    backgroundColor: "#10b981",
    marginHorizontal: 16,
    marginVertical: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  backToListButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default DiseaseData;
