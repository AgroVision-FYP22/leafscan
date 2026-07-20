import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const ModuleCard = ({ title, desc, icon, color, onPress }) => (
  <TouchableOpacity style={[styles.moduleCard, { borderColor: color }]} onPress={onPress}>
    <View style={[styles.moduleIcon, { backgroundColor: color }]}>{icon}</View>
    <Text style={styles.moduleTitle}>{title}</Text>
    <Text style={styles.moduleDesc}>{desc}</Text>
    <View style={[styles.startBtn, { backgroundColor: "#16a34a" }]}>
      <Text style={styles.startBtnText}>Get Started</Text>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
    moduleCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    alignItems: "center",
  },
  moduleIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  moduleTitle: { fontSize: 16, fontWeight: "600", color: "#1f2937", marginBottom: 4, textAlign: "center" },
  moduleDesc: { fontSize: 12, color: "#6b7280", textAlign: "center", marginBottom: 10 },
  startBtn: {
    width: "100%",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  startBtnText: { color: "#fff", fontWeight: "600" },
});

export default ModuleCard;