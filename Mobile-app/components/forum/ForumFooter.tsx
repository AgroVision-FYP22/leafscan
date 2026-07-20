import { router } from "expo-router";
import { Home, Plus } from "lucide-react-native";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

const HomeButton = () => {
  const handleHomePress = () => {
    router.replace("/(tabs)/");
  };

  return (
    <View
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderTopWidth: 1,
        borderTopColor: "#E0E0E0",
        paddingVertical: 10,
        paddingHorizontal: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 8,
        zIndex: 1000,
        marginTop: 10,
      }}
    >
      {/* Home Button */}
      <TouchableOpacity
        onPress={handleHomePress}
        style={{
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Home size={24} color="#1B5E20" />
        <Text
          style={{
            marginTop: 4,
            fontSize: 12,
            color: "#1B5E20",
            fontWeight: "500",
          }}
        >
          Home
        </Text>
      </TouchableOpacity>

      {/* Create Post Button */}
      <TouchableOpacity
        onPress={() => router.push("/(forum)/post/new")}
        style={{
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Plus size={24} color="#1B5E20" />
        <Text
          style={{
            marginTop: 4,
            fontSize: 12,
            color: "#1B5E20",
            fontWeight: "500",
          }}
        >
          Post
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default HomeButton;
