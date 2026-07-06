import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { X } from "lucide-react-native";
import { View, Text } from "@/tw";
import Button from "@/components/ui/button";

export default function SubscriptionCancelScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }}>
      <View className="flex-1 items-center justify-center p-6">
        <View className="w-full max-w-md items-center rounded-3xl bg-white p-8">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-mist">
            <X color="#1e1b2e" size={32} strokeWidth={3} />
          </View>
          <Text className="mt-6 text-center font-display text-2xl text-ink">
            Pago cancelado
          </Text>
          <Text className="mt-3 text-center font-sans text-base text-ink/70">
            No se realizó ningún cobro. Puedes volver a intentarlo cuando
            quieras.
          </Text>
          <View className="mt-8 w-full gap-3">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => router.replace("/professional/subscription")}
            >
              Volver a los planes
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onPress={() => router.replace("/professional/dashboard")}
            >
              Ir a mi panel
            </Button>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
