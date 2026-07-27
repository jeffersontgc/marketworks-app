import React from "react";
import { Star, MapPin } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { formatCordoba } from "@/utils/utils";
import ServicePhoto from "@/components/ui/service-photo";
import Check from "@/components/ui/check";
import FavoriteHeart from "@/components/client/favorite-heart";
import { useFavorites } from "@/components/client/use-favorites";
import type { PopularService } from "./types";

interface Props {
  service: PopularService;
  onPress: (uuid: string) => void;
}

/** Card de un servicio en promoción (tab Promociones): banner 16:9 + info. */
const PromoCard: React.FC<Props> = ({ service, onPress }) => {
  const pro = service.professional;
  const { isServiceFavorite, toggleService } = useFavorites();
  const discount =
    service.basePrice != null && service.effectivePrice != null
      ? Math.round((1 - service.effectivePrice / service.basePrice) * 100)
      : 0;

  return (
    <Pressable
      onPress={() => onPress(service.uuid)}
      className="overflow-hidden rounded-3xl border border-ink/10 bg-white active:opacity-90"
    >
      {/* Banner con proporción fija 16:9 (se adapta al ancho; la foto llena sin
          deformar). ServicePhoto en modo `fill`. */}
      <View
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: 16 / 9 }}
      >
        <ServicePhoto uri={service.photo} fill />
        <View className="absolute left-3 top-3 rounded-full bg-coral px-3 py-1">
          <Text className="font-sans-bold text-xs text-white">-{discount}%</Text>
        </View>
        {pro.rating != null && pro.rating > 0 ? (
          <View className="absolute bottom-2 left-3 flex-row items-center gap-1 rounded-full bg-white px-2.5 py-1">
            <Star color="#ff6a4c" fill="#ff6a4c" size={13} />
            <Text className="font-sans-bold text-xs text-ink">
              {pro.rating.toFixed(1)}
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

      {/* Info */}
      <View className="gap-2 p-4">
        <Text className="font-display text-lg text-ink" numberOfLines={1}>
          {service.title}
        </Text>

        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-row items-center gap-1">
            <Text
              className="shrink font-sans text-sm text-ink/60"
              numberOfLines={1}
            >
              {pro.firstname} {pro.lastname}
            </Text>
            <Check verified={pro.isVerified} size="sm" />
          </View>
          {pro.city?.name ? (
            <View className="flex-row items-center gap-0.5">
              <MapPin color="#1e1b2e80" size={13} />
              <Text className="font-sans text-xs text-ink/50" numberOfLines={1}>
                {pro.city.name}
              </Text>
            </View>
          ) : null}
        </View>

        <View className="flex-row items-end gap-2">
          {service.basePrice != null ? (
            <Text className="font-sans text-sm text-ink/45 line-through">
              {formatCordoba(service.basePrice)}
            </Text>
          ) : null}
          {service.effectivePrice != null ? (
            <Text className="font-display text-2xl text-coral">
              {formatCordoba(service.effectivePrice)}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
};

export default PromoCard;
