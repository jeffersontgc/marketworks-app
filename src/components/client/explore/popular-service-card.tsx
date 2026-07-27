import React from "react";
import { Star, MapPin } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import ServicePhoto from "@/components/ui/service-photo";
import Check from "@/components/ui/check";
import FavoriteHeart from "@/components/client/favorite-heart";
import { useFavorites } from "@/components/client/use-favorites";
import type { PopularService } from "./types";

interface Props {
  service: PopularService;
  onPress: (uuid: string) => void;
}

/** Card "popular": banner del servicio (o placeholder) + info sobre fondo blanco. */
const PopularServiceCard: React.FC<Props> = ({ service, onPress }) => {
  const pro = service.professional;
  const rating = pro.rating;
  const { isServiceFavorite, toggleService } = useFavorites();

  return (
    <Pressable
      onPress={() => onPress(service.uuid)}
      style={{ width: 260 }}
      className="overflow-hidden rounded-3xl border border-ink/10 bg-white active:opacity-90"
    >
      {/* Banner del servicio o placeholder MarketWorks */}
      <View
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: 16 / 9 }}
      >
        <ServicePhoto uri={service.photo} fill />
        {rating != null && rating > 0 ? (
          <View className="absolute left-3 top-3 flex-row items-center gap-1 rounded-full bg-white px-2.5 py-1">
            <Star color="#ff6a4c" fill="#ff6a4c" size={13} />
            <Text className="font-sans-bold text-xs text-ink">
              {rating.toFixed(1)}
            </Text>
          </View>
        ) : null}
        {service.promoActive &&
        service.basePrice != null &&
        service.effectivePrice != null ? (
          <View className="absolute bottom-2 left-3 rounded-full bg-coral px-2.5 py-1">
            <Text className="font-sans-bold text-xs text-white">
              -{Math.round((1 - service.effectivePrice / service.basePrice) * 100)}%
            </Text>
          </View>
        ) : null}
        <View className="absolute right-3 top-3">
          <FavoriteHeart
            overlay
            active={isServiceFavorite(service.uuid)}
            onPress={() => toggleService(service.uuid)}
          />
        </View>
      </View>

      {/* Información del servicio */}
      <View className="p-4">
        <Text className="font-display text-lg text-ink" numberOfLines={1}>
          {service.title}
        </Text>

        <View className="mt-1 flex-row items-center gap-1">
          <Text className="shrink font-sans text-sm text-ink/60" numberOfLines={1}>
            {pro.firstname} {pro.lastname}
          </Text>
          <Check verified={pro.isVerified} size="sm" />
        </View>

        {pro.city?.name ? (
          <View className="mt-3 flex-row items-center gap-1">
            <MapPin color="#1e1b2e80" size={13} />
            <Text className="font-sans text-xs text-ink/60" numberOfLines={1}>
              {pro.city.name}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
};

export default PopularServiceCard;
