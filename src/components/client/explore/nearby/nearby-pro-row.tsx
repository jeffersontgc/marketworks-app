import React from "react";
import { BadgeCheck } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { formatCordoba } from "@/utils/utils";
import { NEGOTIABLE_PRICE } from "@/utils/data";
import { formatDistance } from "./nearby.helpers";
import NearbyAvatar from "./nearby-avatar";
import NearbyRating from "./nearby-rating";
import type { NearbyProfessional } from "./nearby.types";

interface NearbyProRowProps {
  item: NearbyProfessional;
  isSelected: boolean;
  onPress: (item: NearbyProfessional) => void;
}

/**
 * Fila de la hoja: quién, qué hace, confianza y a cuánto está. Un toque la
 * resalta y centra su pin; un segundo toque (ya resaltada) abre el perfil.
 */
const NearbyProRow: React.FC<NearbyProRowProps> = ({ item, isSelected, onPress }) => {
  const { professional } = item;
  const fullName = `${professional.firstname} ${professional.lastname}`;
  const distanceLabel = formatDistance(item.distanceKm);
  const profession = professional.workType?.name ?? "Profesional";

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`${fullName}, ${profession}, a ${distanceLabel}`}
      accessibilityHint={isSelected ? "Toque de nuevo para ver el perfil" : "Muestra su ubicación en el mapa"}
      accessibilityState={{ selected: isSelected }}
      className={`flex-row items-center gap-3 border-t border-ink/[0.06] px-[18px] py-3 ${
        isSelected ? "bg-cloud" : "bg-white"
      }`}
    >
      <NearbyAvatar professional={professional} size={48} />
      <View className="min-w-0 flex-1">
        <Text className="font-sans-bold text-[15px] text-ink" numberOfLines={1}>
          {fullName}
        </Text>
        <Text className="mt-[3px] font-sans text-[12.5px] text-ink/60" numberOfLines={1}>
          {profession}
        </Text>
        <View className="mt-[3px] flex-row flex-wrap items-center gap-2">
          <NearbyRating professional={professional} />
          {professional.isVerified ? (
            <View className="flex-row items-center gap-1 rounded-full bg-ok-soft px-2 py-1">
              <BadgeCheck color="#12805c" size={12} />
              <Text className="font-sans-bold text-[11px] text-ok">Verificado</Text>
            </View>
          ) : null}
          {item.isAvailableToday ? (
            <View className="rounded-full bg-cloud px-2 py-1">
              <Text className="font-sans-bold text-[11px] text-ink">Hoy</Text>
            </View>
          ) : null}
        </View>
      </View>
      <View className="items-end">
        <Text className="font-sans-bold text-[15px] text-ink" style={{ fontVariant: ["tabular-nums"] }}>
          {distanceLabel}
        </Text>
        <Text className="font-sans text-[12.5px] text-ink/60">
          {item.fromPrice != null ? `desde ${formatCordoba(item.fromPrice)}` : NEGOTIABLE_PRICE}
        </Text>
      </View>
    </Pressable>
  );
};

export default React.memo(NearbyProRow);
