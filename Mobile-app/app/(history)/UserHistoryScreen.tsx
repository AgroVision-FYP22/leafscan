import React from "react";
import { SafeAreaView, StyleSheet, Text } from "react-native";
import HistoryList from "./HistoryList";

// TODO: Replace with actual user ID from auth context or props
const USER_ID = "user123";

const UserHistoryScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>My Diagnosis History</Text>
      <HistoryList userId={USER_ID} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#22C55E",
    marginBottom: 16,
    textAlign: "center",
  },
});

export default UserHistoryScreen;
