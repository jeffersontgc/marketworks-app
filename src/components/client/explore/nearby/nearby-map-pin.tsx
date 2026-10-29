import React from "react";
import { Star } from "lucide-react-native";
import { View, Text } from "@/tw";
import NearbyAvatar from "./nearby-avatar";
import type { NearbyProfessional } from "./nearby.types";

interface NearbyMapPinProps {
  item: NearbyProfessional;
  isSelected: boolean;
}

const PIN_SHADOW = {
  elevation: 5,
  shadowColor: "#1e1b2e",
  shadowOpacity: 0.3,
  shadowRadius: 7,
  shadowOffset: { width: 0, height: 4 },
};
const SELECTED_SCALE = 1.08;

/** Pin del mapa: burbuja (foto + calificación, o "Nuevo") con su punta hacia el lugar. */
const NearbyMapPin: React.FC<NearbyMapPinProps> = ({ item, isSelected }) => {
  const { professional } = item;
  const hasReviews = (professional.reviewsCount ?? 0) > 0;
  const surfaceClass = isSelected ? "bg-ink" : "bg-white";

  return (
    <View
      accessible
      accessibilityLabel={`${professional.firstname} ${professional.lastname}, a ${item.distanceKm} km`}
      className="items-center"
      style={{ transform: [{ scale: isSelected ? SELECTED_SCALE : 1 }] }}
    >
      <View
        className={`flex-row items-center gap-1.5 rounded-full py-1 pl-1 pr-2.5 ${surfaceClass}`}
        style={PIN_SHADOW}
      >
        <NearbyAvatar professional={professional} size={28} />
        {hasReviews ? (
          <>
            <Star color="#f5a524" fill="#f5a524" size={12} />
            <Text className={`font-sans-bold text-xs ${isSelected ? "text-white" : "text-ink"}`}>
              {(professional.rating ?? 0).toFixed(1)}
            </Text>
          </>
        ) : (
          <Text className={`font-sans-bold text-xs ${isSelected ? "text-coral" : "text-ink/70"}`}>
            Nuevo
          </Text>
        )}
      </View>
      {/* Punta: un cuadrado girado 45° que asoma bajo la burbuja. */}
      <View className={`-mt-1.5 h-2.5 w-2.5 rotate-45 ${surfaceClass}`} />
    </View>
  );
};

export default React.memo(NearbyMapPin);
