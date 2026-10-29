import React from "react";
import { ActivityIndicator } from "react-native";
import { ChevronDown, LocateFixed, MapPin } from "lucide-react-native";
import { Text, Pressable } from "@/tw";
import type { ExploreOrigin } from "./nearby.types";

interface OriginPillProps {
  origin: ExploreOrigin;
  isLocating: boolean;
  onPress: () => void;
}

/** Desde dónde se busca ("Su ubicación actual", "Casa"…); tocarlo abre el selector. */
const OriginPill: React.FC<OriginPillProps> = ({ origin, isLocating, onPress }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={`Buscando desde ${origin.label}. Cambiar ubicación`}
    className="min-h-[40px] max-w-[55%] flex-row items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 active:opacity-80"
  >
    {isLocating ? (
      <ActivityIndicator size="small" color="#2f6bff" />
    ) : origin.source === "gps" ? (
      <LocateFixed color="#2f6bff" size={15} />
    ) : (
      <MapPin color="#2f6bff" size={15} />
    )}
    <Text className="shrink font-sans-bold text-[13px] text-ink" numberOfLines={1}>
      {origin.source === "gps" ? "Su ubicación" : origin.label}
    </Text>
    <ChevronDown color="#1e1b2e" size={15} />
  </Pressable>
);

export default OriginPill;
