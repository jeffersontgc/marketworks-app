import React from "react";
import { StatusBar } from "expo-status-bar";
import { View } from "@/tw";
import AuthBrand from "@/components/auth/auth-brand";

/**
 * Splash de marca en JS (continúa al splash nativo): fondo oscuro y logo
 * centrado. Se muestra durante la carga real (sesión) y desaparece al renderizar
 * el destino.
 */
export default function BrandSplash() {
  return (
    <View
      className="flex-1 items-center justify-center"
      style={{ flex: 1, backgroundColor: "#1e1b2e" }}
    >
      <StatusBar style="light" />
      <AuthBrand tone="dark" layout="stack" size="lg" />
    </View>
  );
}
