import React from "react";
import { Clock3, Star } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import Avatar from "@/components/client/dashboard/avatar";
import Check from "@/components/ui/check";
import { formatCordoba } from "@/utils/utils";
import { NEGOTIABLE_PRICE } from "@/utils/data";
import { formatDistance } from "./nearby.helpers";
import type { NearbyProfessional } from "./nearby.types";

interface NearbyProRowProps {
  item: NearbyProfessional;
  isSelected?: boolean;
  onPress: (uuid: string) => void;
}

/** Fila de la lista por distancia: quién, qué hace, confianza y a cuánto está. */
const NearbyProRow: React.FC<NearbyProRowProps> = ({ item, isSelected, onPress }) => {
  const { professional } = item;
  const fullName = `${professional.firstname} ${professional.lastname}`;
  const reviewsCount = professional.reviewsCount ?? 0;
  const distanceLabel = formatDistance(item.distanceKm);
  const profession = professional.workType?.name ?? "Profesional";

  return (
    <Pressable
      onPress={() => onPress(professional.uuid)}
      accessibilityRole="button"
      accessibilityLabel={`${fullName}, ${profession}, a ${distanceLabel}`}
      className={`flex-row items-center gap-3 rounded-3xl border bg-white p-3 active:opacity-90 ${
        isSelected ? "border-ink" : "border-ink/10"
      }`}
    >
      <Avatar src={professional.pictureProfile} f={professional.firstname} l={professional.lastname} size={48} />
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-1">
          <Text className="shrink font-sans-bold text-[15px] text-ink" numberOfLines={1}>
            {fullName}
          </Text>
          <Check verified={professional.isVerified} size="sm" />
        </View>
        <Text className="mt-0.5 font-sans text-xs text-coral" numberOfLines={1}>
          {profession}
        </Text>
        <View className="mt-1 flex-row items-center gap-2">
          {reviewsCount > 0 ? (
            <View className="flex-row items-center gap-1">
              <Star color="#ff6a4c" fill="#ff6a4c" size={12} />
              <Text className="font-sans-bold text-xs text-ink">{(professional.rating ?? 0).toFixed(1)}</Text>
              <Text className="font-sans text-xs text-ink/45">({reviewsCount})</Text>
            </View>
          ) : (
            <Text className="font-sans text-xs text-ink/45">Sin reseñas aún</Text>
          )}
          {item.isAvailableToday ? (
            <View className="flex-row items-center gap-0.5 rounded-full bg-cloud px-1.5 py-0.5">
              <Clock3 color="#1e1b2e" size={11} />
              <Text className="font-sans-bold text-[10px] text-ink">Atiende hoy</Text>
            </View>
          ) : null}
        </View>
      </View>
      <View className="items-end">
        <Text className="font-sans-bold text-[15px] text-ink">{distanceLabel}</Text>
        <Text className="font-sans text-[11px] text-ink/55">
          {item.fromPrice != null ? `desde ${formatCordoba(item.fromPrice)}` : NEGOTIABLE_PRICE}
        </Text>
      </View>
    </Pressable>
  );
};

export default React.memo(NearbyProRow);
