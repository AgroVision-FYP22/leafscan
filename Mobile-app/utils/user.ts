import AsyncStorage from "@react-native-async-storage/async-storage";
const STORAGE_KEYS = {
  USER_DATA: "@user_data",
  USER_SESSION: "@user_session",
  USER_TOKEN: "@user_token",
};

export const getUserId = async (): Promise<string | null> => {
  const user_data_json = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
  if (!user_data_json) {
    console.warn("No user data found in storage");
    return null;
  }
  try {
    const user_data = JSON.parse(user_data_json);
    return user_data.id || null;
  } catch (error) {
    console.error("Error parsing user data from storage", error);
    return null;
  }
};

export const getToken = async (): Promise<string | null> => {
  const token = await AsyncStorage.getItem(STORAGE_KEYS.USER_TOKEN);
  return token;
};
