import "../global.css";

import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { Sora_800ExtraBold } from "@expo-google-fonts/sora";
import { ApolloProvider } from "@apollo/client";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import apolloClient from "@/lib/apollo";
import AuthProvider from "@/context/auth";
import GlobalProvider from "@/context/global";
import ToastProvider from "@/context/toast";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    Sora_800ExtraBold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  // Ocultamos el splash nativo al cargar las fuentes; ya en JS toma el relevo
  // el `BrandSplash` (mismo fondo + logo + texto) mientras resuelve la sesión.
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <ApolloProvider client={apolloClient}>
        <AuthProvider>
          <GlobalProvider>
            <ToastProvider>
              <Stack screenOptions={{ headerShown: false }} />
            </ToastProvider>
          </GlobalProvider>
        </AuthProvider>
      </ApolloProvider>
    </SafeAreaProvider>
  );
}
