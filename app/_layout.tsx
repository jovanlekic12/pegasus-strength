// app/layout.tsx
import { AuthProvider } from "@/src/context/AuthContext";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-url-polyfill/auto";

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: true }} />
    </AuthProvider>
  );
}
