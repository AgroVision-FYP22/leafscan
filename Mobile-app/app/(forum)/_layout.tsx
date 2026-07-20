import { Stack } from "expo-router";

export default function ForumLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{title:"Forum Home"}} />
        <Stack.Screen name="post/[id]" options={{title:"Post Details"}} />
        <Stack.Screen name="post/new" options={{title:"New Post"}} />
        <Stack.Screen name="comments/[id]" options={{title:"Comments"}} />  
    </Stack>
  );
}