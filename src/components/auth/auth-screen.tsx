import React from "react";
import { KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { View } from "@/tw";
import AuthBrand from "@/components/auth/auth-brand";

interface Props {
  children: React.ReactNode;
  /** Solo los formularios largos (registro) scrollean; login/welcome/etc no. */
  scroll?: boolean;
}

/** Header oscuro decorativo con la marca (fijo, no scrollea). */
const Header = (
  <View style={{ height: 230 }} className="overflow-hidden bg-ink">
    <View className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-coral/30" />
    <View className="absolute -left-12 top-20 h-40 w-40 rounded-full bg-white/5" />
    <View className="absolute right-16 top-28 h-24 w-24 rounded-full bg-coral/20" />
    <View className="flex-1 items-center justify-center">
      <AuthBrand tone="dark" layout="stack" />
    </View>
  </View>
);

/**
 * Estructura común de las pantallas de autenticación: header oscuro decorativo
 * (fijo) + tarjeta blanca redondeada. En modo `scroll` solo la tarjeta (el
 * formulario) scrollea; el header queda fijo.
 */
const AuthScreen: React.FC<Props> = ({ children, scroll = false }) => (
  <SafeAreaView className="flex-1 bg-white" style={{ flex: 1 }} edges={["bottom"]}>
    <StatusBar style="light" />
    {scroll ? (
      <>
        {Header}
        <View className="-mt-6 flex-1 overflow-hidden rounded-t-[2.5rem] bg-white">
          <KeyboardAwareScrollView
            contentContainerStyle={{
              paddingHorizontal: 24,
              paddingTop: 32,
              paddingBottom: 40,
            }}
            keyboardShouldPersistTaps="handled"
            enableOnAndroid
            extraScrollHeight={20}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </KeyboardAwareScrollView>
        </View>
      </>
    ) : (
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {Header}
        <View className="-mt-6 flex-1 rounded-t-[2.5rem] bg-white px-6 pb-10 pt-8">
          {children}
        </View>
      </KeyboardAvoidingView>
    )}
  </SafeAreaView>
);

export default AuthScreen;
