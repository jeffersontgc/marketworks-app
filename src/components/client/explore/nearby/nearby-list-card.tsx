import React from "react";
import { LinearGradient } from "expo-linear-gradient";
import { BriefcaseBusiness, Clock3, Navigation } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { formatCordoba } from "@/utils/utils";
import { NEARBY_COVER_GRADIENTS, NEGOTIABLE_PRICE } from "@/utils/data";
import { formatDistance, getStableIndex } from "./nearby.helpers";
import NearbyAvatar from "./nearby-avatar";
import NearbyRating from "./nearby-rating";
import type { NearbyProfessional } from "./nearby.types";

interface NearbyListCardProps {
  item: NearbyProfessional;
  onPress: (uuid: string) => void;
}

const COVER_ICON_SIZE = 34;

/** Tarjeta de la vista Lista: portada del oficio, disponibilidad y distancia arriba. */
const NearbyListCard: React.FC<NearbyListCardProps> = ({ item, onPress }) => {
  const { professional } = item;
  const fullName = `${professional.firstname} ${professional.lastname}`;
  const profession = professional.workType?.name ?? "Profesional";
  const gradient =
    NEARBY_COVER_GRADIENTS[getStableIndex(professional.uuid, NEARBY_COVER_GRADIENTS.length)];
  const priceLabel =
    item.fromPrice != null ? `desde ${formatCordoba(item.fromPrice)}` : NEGOTIABLE_PRICE;

  return (
    <Pressable
      onPress={() => onPress(professional.uuid)}
      accessibilityRole="button"
      accessibilityLabel={`${fullName}, ${profession}, a ${formatDistance(item.distanceKm)}, ${priceLabel}`}
      className="mx-3.5 mb-3 overflow-hidden rounded-[20px] border border-ink/[0.06] bg-white active:opacity-90"
    >
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ height: 110, alignItems: "center", justifyContent: "center" }}
      >
        {professional.workType?.iconUrl ? (
          <Image
            source={professional.workType.iconUrl}
            tintColor="#ffffffe6"
            style={{ width: COVER_ICON_SIZE, height: COVER_ICON_SIZE }}
          />
        ) : (
          <BriefcaseBusiness color="#ffffffe6" size={COVER_ICON_SIZE} />
        )}
        {item.isAvailableToday ? (
          <View className="absolute left-2.5 top-2.5 flex-row items-center gap-1 rounded-full bg-ink px-2 py-1">
            <Clock3 color="#ffffff" size={12} />
            <Text className="font-sans-bold text-[11px] text-white">Disponible hoy</Text>
          </View>
        ) : null}
        <View className="absolute right-2.5 top-2.5 flex-row items-center gap-1 rounded-full bg-cloud px-2 py-1">
          <Navigation color="#1e1b2e" size={12} />
          <Text className="font-sans-bold text-[11px] text-ink">{formatDistance(item.distanceKm)}</Text>
        </View>
      </LinearGradient>
      <View className="flex-row items-center gap-3 px-3.5 pb-3.5 pt-3">
        <NearbyAvatar professional={professional} size={44} />
        <View className="min-w-0 flex-1">
          <Text className="font-sans-bold text-[15px] text-ink" numberOfLines={1}>
            {fullName}
          </Text>
          <Text className="font-sans text-[13px] text-ink/60" numberOfLines={1}>
            {`${profession} · ${priceLabel}`}
          </Text>
        </View>
        <NearbyRating professional={professional} />
      </View>
    </Pressable>
  );
};

export default React.memo(NearbyListCard);
