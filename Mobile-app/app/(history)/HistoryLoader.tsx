import React from "react";
import { ActivityIndicator, View, Text, StyleSheet } from "react-native";

const HistoryLoader = () => (
  <View style={styles.container}>
    <ActivityIndicator size="large" color="#22C55E" />
    <Text style={styles.text}>Loading history...</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
  },
  text: {
    marginLeft: 12,
    color: "#22C55E",
    fontSize: 16,
    fontWeight: "500",
  },
});

export default HistoryLoader;
