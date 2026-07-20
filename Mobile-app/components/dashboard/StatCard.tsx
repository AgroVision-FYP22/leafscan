import { StyleSheet, Text, View } from "react-native";

const StatCard = ({ value, label }) => (
  <View style={styles.statCard}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: "#dcfce7",
  },
  statValue: { fontSize: 22, fontWeight: "700", color: "#16a34a" },
  statLabel: { color: "#6b7280", fontSize: 13, textAlign: "center" },
  modulesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 10,
    textAlign: "center",
  },
});

export default StatCard;