import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function Prediction() {
  const { data } = useLocalSearchParams();
  const router = useRouter();

  if (!data) {
    return (
      <View style={styles.centered}>
        <Text style={styles.noDataText}>No prediction data available.</Text>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  let parsed;
  try {
    parsed = JSON.parse(data as string);
  } catch (e) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Error parsing diagnosis data.</Text>
      </View>
    );
  }

  const { disease_data, confidence, cloudinary_url, weather } = parsed;
  // console.log(parsed);

  const getConfidenceColor = (value: number) => {
    const pct = value * 100;
    if (pct >= 90) return styles.confidenceHigh;
    if (pct >= 70) return styles.confidenceMedium;
    return styles.confidenceLow;
  };

  return (
    <ScrollView style={styles.container}>
      {/* Plant & Disease Info */}
      <View style={styles.card}>
        <Text style={styles.diseaseName}>
          {disease_data?.disease_name || "Unknown Disease"}
        </Text>
        <Text style={styles.plantText}>
          Plant: <Text style={styles.plantBold}>{disease_data?.plant_name}</Text>
        </Text>
        <View style={[styles.confidenceBadge, getConfidenceColor(confidence)]}>
          <Text style={styles.confidenceText}>
            {(confidence * 100).toFixed(1)}% Confidence
          </Text>
        </View>
      </View>

      {/* Plant Image */}
      {cloudinary_url && (
        <Image
          source={{ uri: cloudinary_url }}
          style={styles.image}
          resizeMode="cover"
        />
      )}

      {/* Disease Details */}
      <View style={styles.sectionList}>
        {disease_data?.description && (
          <View style={styles.card}>
            <Text style={[styles.sectionTitle, { color: "#ea580c" }]}>
              Description
            </Text>
            <Text style={styles.sectionText}>{disease_data.description}</Text>
          </View>
        )}

        {disease_data?.symptoms && (
          <View style={styles.card}>
            <Text style={[styles.sectionTitle, { color: "#dc2626" }]}>
              Symptoms
            </Text>
            {disease_data.symptoms
              .split("\n")
              .filter(line => line.trim() !== "")
              .map((line, idx) => (
                <Text key={idx} style={styles.bullet}>
                  • {line.trim()}
                </Text>
              ))}
          </View>
        )}

        {disease_data?.causes && (
          <View style={styles.card}>
            <Text style={[styles.sectionTitle, { color: "#9333ea" }]}>
              Causes
            </Text>
            <Text style={styles.sectionText}>{disease_data.causes}</Text>
          </View>
        )}

        {disease_data?.spread_mechanisms && (
          <View style={styles.card}>
            <Text style={[styles.sectionTitle, { color: "#2563eb" }]}>
              How it Spreads
            </Text>
            <Text style={styles.sectionText}>
              {disease_data.spread_mechanisms}
            </Text>
          </View>
        )}
      </View>

      {/* Care Advices */}
      {disease_data?.care_advices && (
        <View style={styles.card}>
          <Text style={[styles.sectionTitle, { color: "#15803d" }]}>
            Care Recommendations
          </Text>
          {disease_data.care_advices
            .split("\n")
            .filter(line => line.trim() !== "")
            .map((line, idx) => (
              <View key={idx} style={styles.adviceItem}>
                <View style={styles.adviceNumber}>
                  <Text style={styles.adviceNumberText}>{idx + 1}</Text>
                </View>
                <Text style={styles.adviceText}>{line.trim()}</Text>
              </View>
            ))}
        </View>
      )}


      {/* Weather Forecast */}
      {weather?.data?.forecast && (
        <View style={styles.card}>
          <Text style={[styles.sectionTitle, { color: "#1d4ed8" }]}>
            7-Day Forecast ({weather.data.location})
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {weather.data.forecast.map((day: any, idx: number) => (
              <View key={idx} style={styles.weatherCard}>
                <Text style={styles.weatherDate}>{day.date}</Text>
                <Text style={styles.weatherText}>
                  {day.min_temp}° - {day.max_temp}°C
                </Text>
                <Text style={styles.weatherHumidity}>
                  {day.humidity}% Humidity
                </Text>
                <Text style={styles.weatherText}>
                  {day.wind_speed} km/h
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Back Button */}
      <Pressable style={styles.backButtonDark} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>Back</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
    padding: 16,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f9fafb",
  },
  noDataText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
  },
  errorText: {
    color: "#dc2626",
    fontSize: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  diseaseName: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#dc2626",
    textAlign: "center",
  },
  plantText: {
    fontSize: 16,
    color: "#374151",
    textAlign: "center",
    marginTop: 4,
  },
  plantBold: {
    fontWeight: "600",
  },
  confidenceBadge: {
    alignSelf: "center",
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  confidenceText: {
    color: "#fff",
    fontWeight: "600",
  },
  confidenceHigh: { backgroundColor: "#16a34a" },
  confidenceMedium: { backgroundColor: "#facc15" },
  confidenceLow: { backgroundColor: "#dc2626" },
  image: {
    maxWidth: "100%",
    height: 250,
    borderRadius: 16,
    marginBottom: 20,
  },
  sectionList: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 15,
    color: "#374151",
  },
  adviceItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#f0fdf4",
    borderLeftWidth: 4,
    borderLeftColor: "#22c55e",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  adviceNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#16a34a",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  adviceNumberText: { color: "#fff", fontWeight: "700" },
  adviceText: { color: "#111827", fontWeight: "500" },
  relevanceText: { fontSize: 13, color: "#4b5563", marginTop: 4 },
  weatherCard: {
    backgroundColor: "#eff6ff",
    padding: 14,
    borderRadius: 12,
    width: 140,
    marginRight: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  weatherDate: { fontWeight: "600", fontSize: 14 },
  weatherText: { fontSize: 13, color: "#374151" },
  weatherHumidity: { fontSize: 13, color: "#2563eb", fontWeight: "500" },
  backButton: {
    backgroundColor: "#16a34a",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 16,
  },
  backButtonDark: {
    backgroundColor: "#374151",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 30,
  },
  backButtonText: {
    color: "#fff",
    fontWeight: "600",
    textAlign: "center",
  },
  bullet: {
  fontSize: 15,
  color: "#374151",
  marginBottom: 6,
},
});
