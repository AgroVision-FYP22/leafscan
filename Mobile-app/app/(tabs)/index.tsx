/* eslint-disable @typescript-eslint/no-unused-vars */
import { BACKEND_URL } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import {
  BookOpen,
  Bot,
  Camera,
  Cloud,
  MapPin,
  Users,
} from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  FadeInRight,
  FadeInUp,
} from "react-native-reanimated";
import useGeolocation from "../../hooks/useGeolocation";

const { width } = Dimensions.get("window");

const STORAGE_KEYS = {
  USER_DATA: "@user_data",
  USER_SESSION: "@user_session",
  USER_TOKEN: "@user_token",
};

// User data interface (unchanged)
interface UserData {
  id: string;
  email: string;
  fullName: string;
  firstName: string;
  lastName: string;
  avatarUrl: string;
  createdAt: string;
  lastSignIn: string;
}

export default function HomeScreen() {
  const { location, error: locationError } = useGeolocation();
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [displayName, setDisplayName] = useState("Guest User");

  // --- FIX APPLIED HERE ---
  // This hook will run the loadUserData function every time the screen comes into focus.
  // It also runs on the initial mount, so it replaces both of your previous useEffect hooks.
  useFocusEffect(
    useCallback(() => {
      loadUserData();
    }, [])
  );

  const loadUserData = async () => {
    try {
      setLoading(true);
      const userDataString = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);

      if (userDataString) {
        const parsedData: UserData = JSON.parse(userDataString);
        setUserData(parsedData);

        // Set display name with fallback logic
        if (parsedData.fullName) {
          setDisplayName(parsedData.fullName);
        } else if (parsedData.firstName && parsedData.lastName) {
          setDisplayName(`${parsedData.firstName} ${parsedData.lastName}`);
        } else if (parsedData.firstName) {
          setDisplayName(parsedData.firstName);
        } else if (parsedData.email) {
          // Use email username as fallback
          setDisplayName(parsedData.email.split("@")[0]);
        }

        console.log("✅ User data loaded:", parsedData);
      } else {
        console.log("⚠️ No user data found in storage");
        setDisplayName("Guest User");
      }
    } catch (error) {
      console.error("❌ Error loading user data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        if (!location) return;
        setLoading(true);
        const res = await fetch(
          `${BACKEND_URL}/weather/current?latitude=${location.latitude}&longitude=${location.longitude}`
        );
        const data = await res.json();
        setWeatherData(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchWeather();
  }, [location]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(600).springify()}>
          <Text style={styles.greeting}>Welcome back</Text>
          <Text style={styles.username}>{displayName}</Text>
        </Animated.View>

        {/* Stats Grid */}
        <Animated.View
          entering={FadeInUp.delay(200).duration(600).springify()}
          style={styles.statsContainer}
        >
          <EnhancedStatCard
            value="156"
            label="Diagnoses"
            gradient={["rgba(16, 185, 129, 0.1)", "rgba(16, 185, 129, 0.05)"]}
            delay={0}
          />
          <EnhancedStatCard
            value="89%"
            label="Accuracy Rate"
            gradient={["rgba(245, 158, 11, 0.1)", "rgba(245, 158, 11, 0.05)"]}
            delay={100}
          />
          <EnhancedStatCard
            value="2.3k"
            label="Community"
            gradient={["rgba(59, 130, 246, 0.1)", "rgba(59, 130, 246, 0.05)"]}
            delay={200}
          />
        </Animated.View>

        {/* Main Content Grid */}
        <View style={styles.mainGrid}>
          {/* Left Column - Chart and Modules */}

          {/* Right Column - Weather */}
          <Animated.View
            entering={FadeInRight.delay(500).duration(600).springify()}
            style={styles.weatherColumn}
          >
            <View style={styles.weatherCard}>
              <View style={styles.weatherHeader}>
                <MapPin color="#10b981" size={20} />
                <View style={{ marginLeft: 8 }}>
                  <Text style={styles.weatherSubtitle}>Current Location</Text>
                  <Text style={styles.weatherLocation}>
                    {location
                      ? `${location.latitude.toFixed(
                          3
                        )}, ${location.longitude.toFixed(3)}`
                      : "Unknown"}
                  </Text>
                </View>
              </View>

              {loading ? (
                <ActivityIndicator
                  color="#10b981"
                  size="large"
                  style={{ marginTop: 20 }}
                />
              ) : weatherData ? (
                <View style={styles.weatherContent}>
                  <Text style={styles.temperature}>
                    {weatherData.current_temperature?.toFixed(1)}°C
                  </Text>

                  <View style={styles.weatherMeta}>
                    <Cloud color="#6b7280" size={20} />
                    <Text style={styles.weatherMetaText}>
                      {weatherData.current_relative_humidity}% humidity
                    </Text>
                  </View>

                  <View style={styles.weatherGrid}>
                    <View style={styles.weatherMiniCard}>
                      <Text style={styles.weatherMiniLabel}>
                        Rain Precipitation
                      </Text>
                      <Text style={styles.weatherMiniValue}>
                        {weatherData.current_rain} %
                      </Text>
                    </View>
                    <View style={styles.weatherMiniCard}>
                      <Text style={styles.weatherMiniLabel}>Humidity</Text>
                      <Text style={styles.weatherMiniValue}>
                        {weatherData.current_relative_humidity}%
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.weatherDescription}>
                    {weatherData.current_temperature > 30
                      ? "Clear skies"
                      : weatherData.current_temperature > 25
                      ? "Partly cloudy"
                      : "Cloudy"}
                  </Text>
                </View>
              ) : (
                <Text style={styles.weatherError}>
                  Weather data not available
                </Text>
              )}
            </View>
          </Animated.View>
        </View>

        {/* Explore Modules */}
        <Animated.View entering={FadeInUp.delay(600).duration(600).springify()}>
          <View style={styles.modulesHeader}>
            <Text style={styles.modulesTitle}>Explore Modules</Text>
          </View>

          <View style={styles.modulesGrid}>
            <TouchableOpacity
              onPress={() => {
                router.push("/(diagnosis)");
              }}
            >
              <EnhancedModuleCard
                title="Plant Diagnosis"
                desc="Upload or scan leaves"
                color="#10b981"
                icon={<Camera color="#fff" size={28} />}
                onPress={() => router.push("/(diagnosis)")}
                delay={700}
              />
            </TouchableOpacity>
            <EnhancedModuleCard
              title="Community"
              desc="Connect with experts"
              color="#3b82f6"
              icon={<Users color="#fff" size={28} />}
              onPress={() => router.push("/(forum)/index")}
              delay={750}
            />
            <TouchableOpacity
              onPress={() => {
                router.push("/(disease)");
              }}
            >
              <EnhancedModuleCard
                title="Disease Info"
                desc="Comprehensive database"
                color="#f97316"
                icon={<BookOpen color="#fff" size={28} />}
                onPress={() => router.push("/(disease)")}
                delay={800}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                router.push("/(weather)/forecast");
              }}
            >
              <EnhancedModuleCard
                title="Weather"
                desc="7-day forecast"
                color="#22c55e"
                icon={<Cloud color="#fff" size={28} />}
                onPress={() => router.push("/(weather)/forecast")}
                delay={850}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                router.push("/(history)");
              }}
            >
              <EnhancedModuleCard
                title="My History"
                desc="Past diagnoses"
                color="#14b8a6"
                icon={<BookOpen color="#fff" size={28} />}
                onPress={() => router.push("/(weather)/index")}
                delay={900}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                router.push("/(chat)");
              }}
            >
              <EnhancedModuleCard
                title="Chatbot"
                desc="AI assistant"
                color="#f59e0b"
                icon={<Bot color="#fff" size={28} />}
                onPress={() => router.push("/(chat)")}
                delay={950}
              />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Enhanced Stat Card Component
const EnhancedStatCard = ({
  value,
  label,
  gradient,
  delay,
}: {
  value: any;
  label: any;
  gradient: any;
  delay: any;
}) => (
  <Animated.View
    entering={FadeInUp.delay(delay).duration(600).springify()}
    style={styles.statCard}
  >
    <LinearGradient colors={gradient} style={styles.statGradient}>
      <View style={styles.statContent}>
        <View>
          <Text style={styles.statLabel}>{label}</Text>
          <Text style={styles.statValue}>{value}</Text>
        </View>
      </View>
    </LinearGradient>
  </Animated.View>
);

// Enhanced Module Card Component
const EnhancedModuleCard = ({
  title,
  desc,
  color,
  icon,
  onPress,
  delay,
}: {
  title: string;
  desc: string;
  color: string;
  icon: any;
  onPress: any;
  delay: any;
}) => (
  <TouchableOpacity onPress={onPress}>
    <Animated.View
      entering={FadeInUp.delay(delay).duration(600).springify()}
      style={styles.moduleCard}
    >
      <View style={styles.moduleContent}>
        <View style={[styles.moduleIcon, { backgroundColor: color }]}>
          {icon}
        </View>
        <Text style={styles.moduleTitle}>{title}</Text>
        <Text style={styles.moduleDesc}>{desc}</Text>
        <View style={styles.moduleButton}></View>
      </View>
    </Animated.View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  scroll: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 50,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "700",
    color: "#15803d",
    marginBottom: 4,
  },
  username: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1f2937",
    marginBottom: 24,
  },

  // Stats
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  statGradient: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  statContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 11,
    color: "#6b7280",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1f2937",
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },

  // Main Grid
  mainGrid: {
    flexDirection: "column",
    gap: 20,
    marginBottom: 24,
  },
  leftColumn: {
    flex: 1,
  },
  weatherColumn: {
    flex: 1,
  },

  // Chart Card
  chartCard: {
    backgroundColor: "rgba(255, 255, 255,1)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  chartSubtitle: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1f2937",
  },
  chartUpdate: {
    fontSize: 11,
    color: "#9ca3af",
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 150,
    paddingTop: 10,
  },
  barContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  barWrapper: {
    width: "70%",
    height: "100%",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  bar: {
    width: "100%",
    borderRadius: 8,
    minHeight: 20,
  },
  barLabel: {
    fontSize: 10,
    color: "#6b7280",
    marginTop: 8,
  },

  // Weather Card
  weatherCard: {
    backgroundColor: "rgba(255, 255, 255, 1)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  weatherHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  weatherSubtitle: {
    fontSize: 12,
    color: "#6b7280",
  },
  weatherLocation: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
  },
  weatherContent: {
    alignItems: "center",
  },
  temperature: {
    fontSize: 64,
    fontWeight: "800",
    color: "#1f2937",
    marginBottom: 12,
  },
  weatherMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  weatherMetaText: {
    fontSize: 14,
    color: "#6b7280",
  },
  weatherGrid: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    marginBottom: 16,
  },
  weatherMiniCard: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  weatherMiniLabel: {
    fontSize: 11,
    color: "#6b7280",
    marginBottom: 4,
  },
  weatherMiniValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
  },
  weatherDescription: {
    fontSize: 13,
    color: "#6b7280",
    textAlign: "center",
  },
  weatherError: {
    color: "#6b7280",
    textAlign: "center",
    marginTop: 20,
  },

  // Modules
  modulesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modulesTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1f2937",
  },
  modulesSubtitle: {
    fontSize: 12,
    color: "#6b7280",
  },
  modulesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  moduleCard: {
    width: (width - 56) / 2,
    backgroundColor: "rgba(255, 255, 255, 1)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  moduleContent: {
    alignItems: "center",
    padding: 16,
  },
  moduleIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  moduleTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: 4,
  },
  moduleDesc: {
    fontSize: 11,
    color: "#6b7280",
    marginBottom: 12,
  },
  moduleButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: "flex-start",
  },
  moduleButtonText: {
    fontSize: 12,
    color: "#1f2937",
    fontWeight: "600",
  },

  // Floating Button
  floatingButton: {
    position: "absolute",
    right: 20,
    bottom: 20,
    alignItems: "center",
    zIndex: 1000,
  },
  floatingGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingLabel: {
    fontSize: 10,
    color: "#6b7280",
    marginTop: 8,
    textAlign: "center",
  },
});
