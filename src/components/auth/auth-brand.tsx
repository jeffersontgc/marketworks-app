import React from "react";
import { Sparkles } from "lucide-react-native";
import { View, Text } from "@/tw";

interface Props {
  /** `dark` = sobre fondo oscuro (marca coral, texto blanco). */
  tone?: "light" | "dark";
  /** `stack` = mark arriba y wordmark debajo (centrado). */
  layout?: "row" | "stack";
  size?: "md" | "lg";
}

/** Marca de MarketWorks (mark + wordmark) para las pantallas de auth. */
const AuthBrand: React.FC<Props> = ({
  tone = "light",
  layout = "row",
  size = "md",
}) => {
  const dark = tone === "dark";
  const box = size === "lg" ? 72 : 44;
  const icon = size === "lg" ? 34 : 22;
  const word = size === "lg" ? "text-4xl" : "text-2xl";
  const stack = layout === "stack";

  return (
    <View
      className={`items-center gap-3 ${stack ? "flex-col" : "flex-row"}`}
    >
      <View
        style={{ width: box, height: box }}
        className={`items-center justify-center rounded-3xl ${dark ? "bg-coral" : "bg-ink"}`}
      >
        <Sparkles color={dark ? "#1e1b2e" : "#ff6a4c"} size={icon} />
      </View>
      <Text className={`font-display ${word} ${dark ? "text-white" : "text-ink"}`}>
        Market<Text className="text-coral">Works</Text>
      </Text>
    </View>
  );
};

export default AuthBrand;
