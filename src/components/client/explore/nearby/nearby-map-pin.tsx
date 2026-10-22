import React from "react";
import { Star } from "lucide-react-native";
import { View, Text } from "@/tw";
import { Image } from "@/tw/image";
import { getInitials } from "@/utils/utils";
import type { NearbyProfessional } from "./nearby.types";

interface NearbyMapPinProps {
  item: NearbyProfessional;
  isSelected: boolean;
}

/** Pin del mapa: foto o iniciales + calificación ("Nuevo" si aún no tiene reseñas). */
const NearbyMapPin: React.FC<NearbyMapPinProps> = ({ item, isSelected }) => {
  const { professional } = item;
  const hasReviews = (professional.reviewsCount ?? 0) > 0;
  return (
    <View
      accessible
      accessibilityLabel={`${professional.firstname} ${professional.lastname}, a ${item.distanceKm} km`}
      className={`flex-row items-center gap-1 rounded-full py-1 pl-1 pr-2.5 ${
        isSelected ? "bg-ink" : "bg-white"
      }`}
      style={{ elevation: 4, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }}
    >
      <View className="h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-ink">
        {professional.pictureProfile ? (
          <Image source={professional.pictureProfile} style={{ width: 28, height: 28 }} />
        ) : (
          <Text className="font-sans-bold text-[10px] text-white">
            {getInitials(professional.firstname, professional.lastname)}
          </Text>
        )}
      </View>
      {hasReviews ? (
        <>
          <Star color="#ff6a4c" fill="#ff6a4c" size={12} />
          <Text className={`font-sans-bold text-xs ${isSelected ? "text-white" : "text-ink"}`}>
            {(professional.rating ?? 0).toFixed(1)}
          </Text>
        </>
      ) : (
        <Text className={`font-sans-bold text-[11px] ${isSelected ? "text-coral" : "text-ink/70"}`}>
          Nuevo
        </Text>
      )}
    </View>
  );
};

export default React.memo(NearbyMapPin);
