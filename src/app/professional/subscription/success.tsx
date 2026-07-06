import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Check } from "lucide-react-native";
import { View, Text } from "@/tw";
import { useAuth } from "@/context/auth";
import Button from "@/components/ui/button";

export default function SubscriptionSuccessScreen() {
  const router = useRouter();
  const { updateSession } = useAuth();

  // Al volver del checkout, refrescamos la sesión para reflejar el plan Pro.
  React.useEffect(() => {
    updateSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }}>
      <View className="flex-1 items-center justify-center p-6">
        <View className="w-full max-w-md items-center rounded-3xl bg-white p-8">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-coral">
            <Check color="#ffffff" size={32} strokeWidth={3} />
          </View>
          <Text className="mt-6 text-center font-display text-2xl text-ink">
            ¡Suscripción activada!
          </Text>
          <Text className="mt-3 text-center font-sans text-base text-ink/70">
            Tu pago se procesó correctamente. Tu plan Pro se activará en unos
            segundos.
          </Text>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            className="mt-8"
            onPress={() => router.replace("/professional/dashboard")}
          >
            Ir a mi panel
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
