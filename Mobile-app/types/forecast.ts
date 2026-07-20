export interface ForecastData {
  forecast: ForecastEntry[];
  latitude: number;
  longitude: number;
  location: string;
}

export interface ForecastEntry {
  cloud_cover: number;
  date: string;
  humidity: number;
  max_temp: number;
  mean_temp: number;
  min_temp: number;
  rain: number;
  uv_index: number;
  wind_speed: number;
}

export interface CurrentWeatherData {
  current_temperature: number;
  current_relative_humidity: number;
  current_surface_pressure: number;
  current_wind_speed: number;
  current_apparent_temperature: number;
  current_rain: number;
  current_cloud_cover: number;
}
