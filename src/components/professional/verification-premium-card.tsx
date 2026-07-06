import React from "react";
import { ShieldCheck } from "lucide-react-native";
import { View, Text } from "@/tw";

/** Tarjeta informativa sobre la verificación (port del web). */
const VerificationPremiumCard: React.FC<{ className?: string }> = ({ className }) => (
  <View className={`flex-row items-start gap-3 rounded-3xl bg-ink p-5 ${className ?? ""}`}>
    <View className="h-10 w-10 items-center justify-center rounded-2xl bg-coral">
      <ShieldCheck color="#ffffff" size={20} />
    </View>
    <View className="flex-1">
      <Text className="font-display text-base text-white">
        Verificación profesional
      </Text>
      <Text className="mt-1 font-sans text-sm text-white/70">
        Subí tus documentos y, con el plan Pro activo, solicitá la verificación
        para destacar y generar más confianza.
      </Text>
    </View>
  </View>
);

export default VerificationPremiumCard;
