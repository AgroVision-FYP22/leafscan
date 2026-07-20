import {
  Building2,
  CheckCircle2,
  Globe,
  MapPin,
  XCircle,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface ManualInputProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: { village?: string; city: string; country: string }) => void;
}

export default function ManualInput({
  visible,
  onClose,
  onSubmit,
}: ManualInputProps) {
  const [village, setVillage] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");

  const handleSubmit = () => {
    if (!city.trim() || !country.trim()) return;

    onSubmit({
      village: village.trim() || undefined,
      city: city.trim(),
      country: country.trim(),
    });

    // Reset form
    setVillage("");
    setCity("");
    setCountry("");
    onClose();
  };

  const isFormValid = city.trim() && country.trim();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Enter Location</Text>

          <View style={styles.inputContainer}>
            <View style={styles.fieldContainer}>
              <View style={styles.labelRow}>
                <MapPin size={16} color="#388E3C" />
                <Text style={styles.label}>Village (Optional)</Text>
              </View>
              <TextInput
                value={village}
                onChangeText={setVillage}
                placeholder="Enter village"
                style={styles.textInput}
              />
            </View>

            <View style={styles.fieldContainer}>
              <View style={styles.labelRow}>
                <Building2 size={16} color="#388E3C" />
                <Text style={styles.label}>City *</Text>
              </View>
              <TextInput
                value={city}
                onChangeText={setCity}
                placeholder="Enter city"
                style={styles.textInput}
              />
            </View>

            <View style={styles.fieldContainer}>
              <View style={styles.labelRow}>
                <Globe size={16} color="#388E3C" />
                <Text style={styles.label}>Country *</Text>
              </View>
              <TextInput
                value={country}
                onChangeText={setCountry}
                placeholder="Enter country"
                style={styles.textInput}
              />
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <XCircle size={18} color="#2E7D32" style={{ marginRight: 6 }} />
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={!isFormValid}
              style={[
                styles.submitButton,
                !isFormValid && styles.submitButtonDisabled,
              ]}
            >
              <CheckCircle2
                size={18}
                color="white"
                style={{ marginRight: 6 }}
              />
              <Text
                style={[
                  styles.submitButtonText,
                  !isFormValid && styles.submitButtonTextDisabled,
                ]}
              >
                Submit
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E5FFE7",
  },
  modal: {
    backgroundColor: "#F4FFF6",
    borderRadius: 20,
    padding: 28,
    width: "90%",
    shadowColor: "#2E7D32",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1B5E20",
    marginBottom: 24,
    textAlign: "center",
  },
  inputContainer: {
    marginBottom: 28,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 6,
  },
  label: {
    fontSize: 14,
    color: "#388E3C",
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#A5D6A7",
    borderRadius: 10,
    padding: 10,
    fontSize: 16,
    backgroundColor: "#FFFFFF",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 8,
  },
  cancelButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  cancelButtonText: {
    color: "#2E7D32",
    fontSize: 16,
    fontWeight: "600",
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#66BB6A",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  submitButtonDisabled: {
    backgroundColor: "#C8E6C9",
  },
  submitButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  submitButtonTextDisabled: {
    color: "#F1F8E9",
  },
});
