import React from "react";
import { KeyRound } from "lucide-react-native";
import { View, Text } from "@/tw";

/** PIN de inicio que el cliente le dicta al profesional cuando llega. */
const BookingPinCard: React.FC<{ pin: string }> = ({ pin }) => (
  <View className="overflow-hidden rounded-3xl border border-coral/30 bg-white">
    <View className="flex-row items-center gap-2 bg-ink px-5 py-3">
      <KeyRound color="#ff6a4c" size={16} />
      <Text className="font-sans-bold text-sm uppercase tracking-wide text-coral">
        PIN de inicio
      </Text>
    </View>
    <View className="items-center p-5">
      <View
        className="flex-row gap-2"
        accessible
        accessibilityLabel={`PIN de inicio: ${pin.split("").join(" ")}`}
      >
        {pin.split("").map((digit, index) => (
          <View
            key={`${index}-${digit}`}
            className="h-14 w-11 items-center justify-center rounded-2xl border border-ink/15 bg-mist"
          >
            <Text className="font-display text-3xl text-ink">{digit}</Text>
          </View>
        ))}
      </View>
      <Text className="mt-4 text-center font-sans text-sm text-ink/60">
        Déle este PIN al profesional cuando llegue para iniciar el trabajo.
      </Text>
    </View>
  </View>
);

export default BookingPinCard;
