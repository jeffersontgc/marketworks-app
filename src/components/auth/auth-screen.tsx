import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { View } from "@/tw";
import AuthBrand from "@/components/auth/auth-brand";

/**
 * Estructura común de las pantallas de autenticación: header oscuro decorativo
 * con la marca + tarjeta blanca redondeada con el contenido. Mantiene login y
 * registro visualmente idénticos.
 */
const AuthScreen: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <SafeAreaView className="flex-1 bg-white" style={{ flex: 1 }} edges={["bottom"]}>
    <StatusBar style="light" />
    <KeyboardAwareScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
      enableOnAndroid
      extraScrollHeight={20}
    >
      {/* Header decorativo */}
      <View style={{ height: 230 }} className="overflow-hidden bg-ink">
        <View className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-coral/30" />
        <View className="absolute -left-12 top-20 h-40 w-40 rounded-full bg-white/5" />
        <View className="absolute right-16 top-28 h-24 w-24 rounded-full bg-coral/20" />
        <View className="flex-1 items-center justify-center">
          <AuthBrand tone="dark" layout="stack" />
        </View>
      </View>

      {/* Tarjeta de contenido */}
      <View className="-mt-6 flex-1 rounded-t-[2.5rem] bg-white px-6 pb-10 pt-8">
        {children}
      </View>
    </KeyboardAwareScrollView>
  </SafeAreaView>
);

export default AuthScreen;
