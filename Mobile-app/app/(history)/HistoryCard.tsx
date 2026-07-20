import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";

interface HistoryCardProps {
  item: {
    image_url: string;
    prediction: string;
    confidence: number;
    created_at?: string;
    timestamp?: string;
  };
}

const HistoryCard: React.FC<HistoryCardProps> = ({ item }) => (
  <View style={styles.card}>
    <Image source={{ uri: item.image_url }} style={styles.image} />
    <View style={styles.info}>
      <Text style={styles.prediction}>Prediction: {item.prediction}</Text>
      <Text style={styles.confidence}>Confidence: {(item.confidence * 100).toFixed(1)}%</Text>
      <Text style={styles.date}>
        {new Date(item.timestamp || item.created_at || "").toLocaleString()}
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    alignItems: "center",
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 12,
    marginRight: 16,
    backgroundColor: "#e5e7eb",
  },
  info: {
    flex: 1,
  },
  prediction: {
    fontWeight: "bold",
    color: "#22C55E",
    fontSize: 16,
    marginBottom: 4,
  },
  confidence: {
    color: "#64748B",
    fontSize: 14,
    marginBottom: 2,
  },
  date: {
    color: "#94A3B8",
    fontSize: 12,
  },
});

export default HistoryCard;
