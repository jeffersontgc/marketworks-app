import React from "react";
import { View, Text } from "@/tw";

/** Burbuja "escribiendo…" de la otra parte, al pie del hilo. */
const TypingIndicator: React.FC<{ name?: string }> = ({ name }) => (
  <View
    className="self-start rounded-2xl border border-ink/10 bg-white px-4 py-2.5"
    accessibilityLiveRegion="polite"
  >
    <Text className="font-sans text-sm italic text-ink/55">
      {name ? `${name} está escribiendo…` : "Escribiendo…"}
    </Text>
  </View>
);

export default TypingIndicator;
