import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { View, Text, Pressable } from "@/tw";
import AuthBrand from "@/components/auth/auth-brand";

/** Pantalla de bienvenida: marca + accesos a iniciar sesión / crear cuenta. */
export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView
      className="flex-1"
      style={{ flex: 1, backgroundColor: "#1e1b2e" }}
    >
      <StatusBar style="light" />
      <View className="flex-1 justify-between p-6">
        {/* Hero */}
        <View className="flex-1 items-center justify-center gap-6">
          <AuthBrand tone="dark" layout="stack" size="lg" />
          <Text className="max-w-xs text-center font-sans text-base text-white/70">
            Encuentre profesionales verificados o haga crecer su oficio. Todo en
            un solo lugar.
          </Text>
        </View>

        {/* Acciones */}
        <View className="gap-3">
          <Pressable
            onPress={() => router.push("/login")}
            className="items-center rounded-full bg-coral py-4 active:opacity-80"
          >
            <Text className="font-sans-bold text-base text-white">
              Iniciar sesión
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/register")}
            className="items-center rounded-full border-2 border-white/25 py-4 active:opacity-70"
          >
            <Text className="font-sans-bold text-base text-white">
              Crear cuenta
            </Text>
          </Pressable>
          <Text className="mt-2 text-center font-sans text-xs text-white/45">
            © {"2026"} MarketWorks · Nicaragua
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
