import React from "react";
import { Star } from "lucide-react-native";
import { View, Text } from "@/tw";
import type { NearbyProfessional } from "./nearby.types";

interface NearbyRatingProps {
  professional: NearbyProfessional["professional"];
}

/** "★ 4.9 (128)", o "Nuevo" si todavía no tiene reseñas (nunca "0.0"). */
const NearbyRating: React.FC<NearbyRatingProps> = ({ professional }) => {
  const reviewsCount = professional.reviewsCount ?? 0;
  if (reviewsCount === 0) {
    return <Text className="font-sans-bold text-[13px] text-ink/60">Nuevo</Text>;
  }
  return (
    <View className="flex-row items-center gap-[3px]">
      <Star color="#f5a524" fill="#f5a524" size={14} />
      <Text className="font-sans-bold text-[13px] text-ink">
        {(professional.rating ?? 0).toFixed(1)}
        <Text className="font-sans-medium text-ink/60"> ({reviewsCount})</Text>
      </Text>
    </View>
  );
};

export default NearbyRating;
