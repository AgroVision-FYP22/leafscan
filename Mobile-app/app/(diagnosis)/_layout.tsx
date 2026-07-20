import { Stack } from "expo-router";

export default function DiagnosisLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{title:"Image Upload"}} />
      <Stack.Screen name="prediction" options={{title:"Prediction"}} />
    </Stack>
  );
}