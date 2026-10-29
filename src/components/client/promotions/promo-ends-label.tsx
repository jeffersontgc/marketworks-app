import React from "react";
import { Timer } from "lucide-react-native";
import { View, Text } from "@/tw";
import { getPromoEndsLabel } from "./promotions.helpers";

interface PromoEndsLabelProps {
  promoEndAt?: string | null;
  /** Sobre fondo oscuro (la mejor oferta). */
  isOnDark?: boolean;
}

/** "Termina en 3 días" / "Termina hoy, 18:00" (en coral cuando es hoy). */
const PromoEndsLabel: React.FC<PromoEndsLabelProps> = ({ promoEndAt, isOnDark }) => {
  const label = getPromoEndsLabel(promoEndAt);
  if (!label) return null;
  const isHighlighted = label.isUrgent || isOnDark;
  const color = isHighlighted ? "#ff6a4c" : "#1e1b2e9e";
  return (
    <View className="flex-row items-center gap-1">
      <Timer color={color} size={13} />
      <Text className={`font-sans-bold text-[11.5px] ${isHighlighted ? "text-coral" : "text-ink/60"}`}>
        {label.text}
      </Text>
    </View>
  );
};

export default PromoEndsLabel;
