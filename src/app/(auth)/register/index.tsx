import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Search, Briefcase } from "lucide-react-native";
import { useRouter } from "expo-router";
import { View, Text, Pressable, Link } from "@/tw";

export default function RegisterChooser() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white" style={{ flex: 1 }}>
      <View className="flex-1 justify-center p-6">
        <Text className="font-display text-3xl text-ink">Crear cuenta</Text>
        <Text className="mt-1 font-sans text-base text-ink/60">
          ¿Cómo querés usar MarketWorks?
        </Text>

        <View className="mt-8 gap-4">
          <Pressable
            onPress={() => router.push("/register/client")}
            className="flex-row items-center gap-4 rounded-card border border-ink/15 bg-white p-5 active:opacity-80"
          >
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-coral">
              <Search size={22} color="#ffffff" />
            </View>
            <View className="flex-1">
              <Text className="font-display text-lg text-ink">Soy cliente</Text>
              <Text className="font-sans text-sm text-ink/60">
                Busco y contrato profesionales.
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push("/register/professional")}
            className="flex-row items-center gap-4 rounded-card border border-ink/15 bg-white p-5 active:opacity-80"
          >
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-ink">
              <Briefcase size={22} color="#ffffff" />
            </View>
            <View className="flex-1">
              <Text className="font-display text-lg text-ink">Soy profesional</Text>
              <Text className="font-sans text-sm text-ink/60">
                Ofrezco mis servicios y recibo clientes.
              </Text>
            </View>
          </Pressable>
        </View>

        <View className="mt-6 flex-row items-center justify-center gap-1">
          <Text className="font-sans text-sm text-ink/60">¿Ya tenés cuenta?</Text>
          <Link href="/login" className="font-sans text-sm font-bold text-coral">
            Iniciá sesión
          </Link>
        </View>
      </View>
    </SafeAreaView>
  );
}
