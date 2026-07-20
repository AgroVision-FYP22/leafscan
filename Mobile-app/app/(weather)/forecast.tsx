/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import ManualInput from "@/components/weather/ManualInput";
import {
  getCurrentWeather,
  getWeatherForecast,
} from "@/services/weather/forecast";
import { CurrentWeatherData, ForecastEntry } from "@/types/forecast";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ArrowLeft,
  Cloud,
  CloudRain,
  Droplet,
  Droplets,
  Gauge,
  Leaf,
  MapPin,
  Sun,
  Thermometer,
  Umbrella,
  Wind
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function WeatherScreen() {
  const [forecastData, setForecastData] = useState<ForecastEntry[]>([]);
  const [currentData, setCurrentData] = useState<CurrentWeatherData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null
  );
  const [address, setAddress] = useState("");
  const [locationFailed, setLocationFailed] = useState(false);
  const [isManual, setIsManual] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadWeatherData();
  }, []);

  const [isError, setIsError] = useState(false);

  const loadWeatherData = async (isManual: boolean = false) => {
    try {
      setLoading(true);
      if (!isManual) {
        console.log("Fetching current location...");
        await getCurrentLocation();
      }
      let latitude = (await AsyncStorage.getItem("latitude")) || "";
      let longitude = (await AsyncStorage.getItem("longitude")) || "";
      const manualLocation = await AsyncStorage.getItem("manualLocation");
      let address = "";
      if (manualLocation) {
        const { village, city, country } = JSON.parse(manualLocation);
        address = village
          ? `${village}, ${city}, ${country}`
          : `${city}, ${country}`;
      }

      let foreCastResponse;
      if (latitude && longitude) {
        foreCastResponse = await getWeatherForecast(latitude, longitude, null);
      } else {
        foreCastResponse = await getWeatherForecast(null, null, address);
      }
      await AsyncStorage.setItem("latitude", foreCastResponse?.data.latitude.toString());
      await AsyncStorage.setItem("longitude", foreCastResponse?.data.longitude.toString());
      await AsyncStorage.setItem("address", foreCastResponse?.data.location);
      setAddress(foreCastResponse?.data.location);

      if (foreCastResponse?.errors) {
        throw new Error(foreCastResponse?.errors);
      }
      const forecastData: ForecastEntry[] = foreCastResponse?.data.forecast;
      setForecastData(forecastData);

      latitude = foreCastResponse?.data.latitude || latitude;
      longitude = foreCastResponse?.data.longitude || longitude;
      const currentResponse = await getCurrentWeather(latitude, longitude);
      if (currentResponse?.errors) {
        throw new Error(currentResponse?.errors);
      }
      const currentData: CurrentWeatherData = currentResponse?.data;
      setCurrentData(currentData);

      setLocationFailed(false);
    } catch (error) {
      setForecastData([]);
      setCurrentData(null);
      setIsError(true);
      await AsyncStorage.removeItem("manualLocation");
      await AsyncStorage.removeItem("latitude");
      await AsyncStorage.removeItem("longitude");
      await AsyncStorage.removeItem("address");
      console.error("Error loading weather data:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetLocation = async () => {
    await AsyncStorage.removeItem("manualLocation");
    await AsyncStorage.removeItem("latitude");
    await AsyncStorage.removeItem("longitude");
    await AsyncStorage.removeItem("address");
    setIsManual(false);
    setLocationFailed(false);
    loadWeatherData();
  };

  const getCurrentLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Location permission is needed to show weather for your area.",
          [{ text: "OK" }]
        );
        setLocationFailed(true);
        return;
      }

      let locationResult = await Location.getCurrentPositionAsync({});
      setLocation(locationResult);

      const latitude = locationResult.coords.latitude.toString();
      const longitude = locationResult.coords.longitude.toString();

      await AsyncStorage.setItem("latitude", latitude);
      await AsyncStorage.setItem("longitude", longitude);

      console.log("Location obtained:", latitude, longitude);

      // Save location for offline use
      await AsyncStorage.setItem(
        "lastLocation",
        JSON.stringify(locationResult)
      );
    } catch (error) {
      console.error("Error getting location:", error);
      setLocationFailed(true);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWeatherData();
    setRefreshing(false);
  };

  if (isError && !isManual) {
    return (
      <View style={styles.errorContainer}>
        <Leaf size={48} color="#0C4513" />
        <Text style={styles.errorTitle}>Error Loading Weather Data</Text>
        <Text style={styles.errorMessage}>
          There was an error loading the weather data. Please try again later.
        </Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={async () => {
              setIsError(false);
              await getCurrentLocation();
              await loadWeatherData();
            }}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={async () => {
              setIsError(false);
              setIsManual(true);
            }}
          >
            <Text style={styles.retryButtonText}>Enter Location</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#22C55E" />
        <Text style={styles.loadingText}>Getting your weather...</Text>
        <Leaf size={32} color="#22C55E" style={styles.leafIcon} />
      </View>
    );
  }

  if (isManual) {
    return (
      <ManualInput
        visible={isManual}
        onClose={() => setIsManual(false)}
        onSubmit={async (data) => {
          setIsManual(false);
          await AsyncStorage.setItem("manualLocation", JSON.stringify(data));
          await AsyncStorage.removeItem("latitude");
          await AsyncStorage.removeItem("longitude");
          await AsyncStorage.removeItem("address");
          loadWeatherData(true);
          setLocationFailed(false);
        }}
      />
    );
  }

  // Replace the entire return (...) block in your component with this

return locationFailed ? (
    <View style={styles.errorContainer}>
      <Leaf size={48} color="#0C4513" />
      <Text style={styles.errorTitle}>Location Access Failed</Text>
      <Text style={styles.errorMessage}>
        We couldn&apos;t get your location to show personalized weather data.
      </Text>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => loadWeatherData(false)}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.manualButton}
          onPress={() => setIsManual(true)}
        >
          <Text style={styles.manualButtonText}>Enter Location Manually</Text>
        </TouchableOpacity>
      </View>
    </View>
  ) : (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#22C55E"]}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={30} color="#043D09" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <MapPin size={20} color="#043D09" />
            <Text style={styles.location}>{address}</Text>
          </View>
        </View>

        {/* Current Weather */}
        <View style={styles.currentWeather}>
          <View style={styles.mainWeatherInfo}>
            <Text style={styles.temperature}>
              {/* CORRECTED */}
              {(currentData?.current_temperature ?? 0).toFixed(1)}°C
            </Text>
          </View>
          <Text style={styles.feelsLike}>
            {/* CORRECTED */}
            Feels like {(currentData?.current_apparent_temperature ?? 0).toFixed(1)}°C
          </Text>
        </View>

        {/* Weather Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <WeatherDetail
              icon={<Thermometer size={20} color="#22C55E" />}
              label="Feels like"
              // CORRECTED
              value={`${(currentData?.current_apparent_temperature ?? 0).toFixed(1)}°C`}
            />
            <WeatherDetail
              icon={<Droplets size={20} color="#22C55E" />}
              label="Humidity"
              // CORRECTED (Added ?? 0 for safety)
              value={`${currentData?.current_relative_humidity ?? 0}%`}
            />
          </View>
          <View style={styles.detailRow}>
            <WeatherDetail
              icon={<Wind size={20} color="#22C55E" />}
              label="Wind Speed"
              // CORRECTED
              value={`${(currentData?.current_wind_speed ?? 0).toFixed(2)} km/h`}
            />
            <WeatherDetail
              icon={<Cloud size={20} color="#22C55E" />}
              label="Cloud Cover"
              // CORRECTED (Added ?? 0 for safety)
              value={`${currentData?.current_cloud_cover ?? 0} %`}
            />
          </View>
          <View style={styles.detailRow}>
            <WeatherDetail
              icon={<Gauge size={20} color="#22C55E" />}
              label="Pressure"
              // CORRECTED
              value={`${(currentData?.current_surface_pressure ?? 0).toFixed(2)} hPa`}
            />
            <WeatherDetail
              icon={<Droplets size={20} color="#22C55E" />}
              label="Rain"
              // CORRECTED (Added ?? 0 for safety)
              value={`${currentData?.current_rain ?? 0}`}
            />
          </View>
        </View>

        {/* 7-Day Forecast */}
        <View style={styles.forecastContainer}>
          <Text style={styles.forecastTitle}>7-Day Forecast</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.forecastScroll}
          >
            {forecastData?.map((entry, index) => (
              <ForecastCard key={index} entry={entry} />
            ))}
          </ScrollView>
        </View>

        {/*Reset button */}
        <TouchableOpacity style={styles.resetButton} onPress={resetLocation}>
          <View>
            <Text style={styles.plantTipTitle}>Reset Location</Text>
            <Text style={styles.plantTipDescription}>
              Tap to clear your manual location and use GPS again.
            </Text>
          </View>
        </TouchableOpacity>
        {/*Manual input prompt button */}
        <TouchableOpacity
          style={styles.plantTip}
          onPress={() => setIsManual(true)}
        >
          <View style={styles.plantTipText}>
            <Text style={styles.plantTipTitle}>Enter Location Manually</Text>
            <Text style={styles.plantTipDescription}>
              Not getting accurate results? Tap to input your location manually.
            </Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

interface WeatherDetailProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function WeatherDetail({ icon, label, value }: WeatherDetailProps) {
  return (
    <View style={styles.detailItem}>
      <View style={styles.detailHeader}>
        {icon}
        <Text style={styles.detailLabel}>{label}</Text>
      </View>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function ForecastCard({ entry }: { entry: ForecastEntry }) {
  return (
    <View style={styles.forecastCard}>
      <Text style={styles.forecastDay}>{entry.date}</Text>
      <View style={styles.forecastIcon}>
        {entry.max_temp > 30 ? (
          <Sun size={32} color="#fbbf24" />
        ) : entry.rain > 5 ? (
          <CloudRain size={32} color="#60a5fa" />
        ) : entry.cloud_cover > 50 ? (
          <Cloud size={32} color="#9ca3af" />
        ) : (
          <Sun size={32} color="#facc15" />
        )}
      </View>
      <Text style={styles.forecastHigh}>H: {entry.max_temp}°C</Text>
      <Text style={styles.forecastLow}>L: {entry.min_temp}°C</Text>
      <Text style={styles.forecastCondition}>{entry.wind_speed} km/h</Text>

      <View style={styles.forecastDetails}>
        <Detail
          icon={<Cloud size={14} color="#9CA3AF" />}
          text={`${entry.cloud_cover}%`}
        />
        <Detail
          icon={<Droplet size={14} color="#9CA3AF" />}
          text={`${entry.humidity}%`}
        />
        <Detail
          icon={<Umbrella size={14} color="#9CA3AF" />}
          text={`${entry.rain}mm`}
        />
        <Detail
          icon={<Sun size={14} color="#9CA3AF" />}
          text={`UV ${entry.uv_index}`}
        />
      </View>
    </View>
  );
}

const Detail = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <View style={styles.detailRow}>
    {icon}
    <Text style={styles.forecastDetailText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  resetButton: {
    backgroundColor: "#DCFCE7",
    marginHorizontal: 20,
    marginBottom: 40,
    padding: 20,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#64748B",
    fontWeight: "500",
    textAlign: "center",
  },
  leafIcon: {
    marginTop: 8,
    opacity: 0.7,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 100,
    paddingBottom: 20,
    backgroundColor: "linear-gradient(135deg, #DCFCE7 0%, #BBF7D0 100%)",
    alignItems: "center",
    position: "relative",
  },
  backButton: {
    position: "absolute",
    left: 10,
    top: 60,
    zIndex: 1,
    padding: 10,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  location: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    color: "#043D09",
    marginLeft: 8,
  },
  country: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 4,
  },
  currentWeather: {
    backgroundColor: "#FFFFFF",
    margin: 20,
    padding: 32,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  mainWeatherInfo: {
    alignItems: "center",
    justifyContent: "center",
  },
  temperature: {
    fontSize: 64,
    fontWeight: "300",
    color: "#1F2937",
    marginVertical: 8,
    textAlign: "center",
  },
  condition: {
    fontSize: 18,
    color: "#6B7280",
    fontWeight: "500",
    textAlign: "center",
  },
  feelsLike: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 12,
    textAlign: "center",
  },
  detailsContainer: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  detailItem: {
    flex: 1,
    marginHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginLeft: 6,
    fontWeight: "500",
    textAlign: "center",
  },
  detailValue: {
    fontSize: 16,
    color: "#1F2937",
    fontWeight: "600",
    textAlign: "center",
  },
  forecastContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  forecastTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 16,
    textAlign: "center",
  },
  forecastScroll: {
    paddingVertical: 8,
  },
  forecastCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
    marginVertical: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
    borderColor: "#E5E7EB",
    borderWidth: 1,
    marginRight: 12,
  },
  forecastDay: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  forecastIcon: {
    marginVertical: 6,
    height: 40,
    width: 40,
    backgroundColor: "#E5E7EB",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    color: "#22C55E",
  },
  forecastHigh: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    textAlign: "center",
  },
  forecastLow: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 2,
    textAlign: "center",
  },
  forecastCondition: {
    fontSize: 12,
    color: "#22C55E",
    fontWeight: "500",
    textAlign: "center",
    marginBottom: 6,
  },
  forecastDetails: {
    marginTop: 6,
    width: "100%",
    gap: 6,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
  },
  forecastDetailText: {
    fontSize: 10,
    color: "#6B7280",
  },
  plantTip: {
    backgroundColor: "#DCFCE7",
    marginHorizontal: 20,
    marginBottom: 40,
    padding: 20,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  plantTipText: {
    flex: 1,
    marginLeft: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  plantTipTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#16A34A",
    marginBottom: 4,
    textAlign: "center",
  },
  plantTipDescription: {
    fontSize: 14,
    color: "#15803D",
    lineHeight: 20,
    textAlign: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#E5FFE7",
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0C4513",
    marginTop: 16,
    textAlign: "center",
  },
  errorMessage: {
    fontSize: 16,
    color: "#0C4513",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: "row",
    marginTop: 24,
    gap: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  retryButton: {
    backgroundColor: "#0C4513",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  manualButton: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#0C4513",
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  manualButtonText: {
    color: "#0C4513",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});
