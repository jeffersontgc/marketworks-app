import React from "react";
import { View, Text } from "@/tw";

interface DiscountBadgeProps {
  percent: number;
  size: "sm" | "md";
}

/** "−30%" en coral sobre la esquina superior izquierda de la foto del servicio. */
const DiscountBadge: React.FC<DiscountBadgeProps> = ({ percent, size }) => (
  <View
    className={`rounded-[10px] bg-coral ${size === "sm" ? "px-1.5 py-[3px]" : "px-2 py-1"}`}
    accessible
    accessibilityLabel={`${percent}% de descuento`}
  >
    <Text className={`font-display text-white ${size === "sm" ? "text-[11px]" : "text-[13px]"}`}>
      {`-${percent}%`}
    </Text>
  </View>
);

export default DiscountBadge;
