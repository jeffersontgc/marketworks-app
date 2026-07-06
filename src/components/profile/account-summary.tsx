import React from "react";
import { useRouter } from "expo-router";
import { Crown, ChevronRight } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { useAuth } from "@/context/auth";
import { useProfessional } from "@/context/professional";
import Button from "@/components/ui/button";

/**
 * Contexto de cuenta del profesional: estado del plan y cierre de sesión.
 * En web esto vive en la barra lateral; en la app se ubica al final del
 * perfil (pestaña Información).
 */
const AccountSummary: React.FC = () => {
  const router = useRouter();
  const { signOut } = useAuth();
  const { hasActiveSubscription } = useProfessional();

  return (
    <View className="gap-3">
      <Pressable
        onPress={() => router.push("/professional/subscription")}
        className="flex-row items-center gap-3 rounded-3xl bg-ink p-5 active:opacity-90"
      >
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-coral">
          <Crown color="#1e1b2e" size={22} />
        </View>
        <View className="flex-1">
          <Text className="font-sans font-bold text-white">
            {hasActiveSubscription ? "Plan Pro activo" : "Plan Gratis"}
          </Text>
          <Text className="font-sans text-sm text-white/65">
            {hasActiveSubscription
              ? "Gestioná tu suscripción."
              : "Mejorá a Pro para crecer tu negocio."}
          </Text>
        </View>
        <ChevronRight color="#ffffff99" size={18} />
      </Pressable>

      <Button variant="secondary" onPress={signOut}>
        Cerrar sesión
      </Button>
    </View>
  );
};

export default AccountSummary;
