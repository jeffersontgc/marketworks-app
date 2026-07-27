import React from "react";
import { Check as CheckIcon } from "lucide-react-native";
import { View } from "@/tw";

interface Props {
  verified?: boolean | null;
  size?: "sm" | "md";
}

const DIM = { sm: 13, md: 22 } as const;
const ICON = { sm: 8, md: 14 } as const;

/**
 * Sello de verificado (port del `Check` web): círculo coral + check blanco.
 * Solo se muestra cuando `verified` es true.
 */
const Check: React.FC<Props> = ({ verified, size = "md" }) => {
  if (!verified) return null;
  return (
    <View
      accessibilityLabel="Profesional verificado"
      className="items-center justify-center rounded-full bg-coral"
      style={{ width: DIM[size], height: DIM[size] }}
    >
      <CheckIcon
        size={ICON[size]}
        color="#ffffff"
        strokeWidth={size === "sm" ? 3.5 : 3}
      />
    </View>
  );
};

export default Check;
