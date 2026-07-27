import React from "react";
import { useRouter } from "expo-router";
import { Star, MapPin, Briefcase, ArrowRight, Tag } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import Check from "@/components/ui/check";
import FavoriteHeart from "@/components/client/favorite-heart";
import { useFavorites } from "@/components/client/use-favorites";
import type { ProGroup } from "./types";

const initials = (f: string, l: string) =>
  `${f?.[0] ?? ""}${l?.[0] ?? ""}`.toUpperCase();

const ProfessionalCard: React.FC<{ pro: ProGroup }> = ({ pro }) => {
  const router = useRouter();
  const { isProfessionalFavorite, toggleProfessional } = useFavorites();

  return (
    <Pressable
      onPress={() => router.push(`/client/professional/${pro.uuid}`)}
      className="rounded-3xl border border-ink/10 bg-white p-5 active:opacity-90"
    >
      <View className="flex-row items-start gap-3.5">
        <View className="h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-ink">
          {pro.pictureProfile ? (
            <Image source={pro.pictureProfile} style={{ width: 64, height: 64 }} />
          ) : (
            <Text className="font-display text-lg text-white">
              {initials(pro.firstname, pro.lastname) || "?"}
            </Text>
          )}
        </View>

        <View className="flex-1">
          <View className="flex-row items-center gap-1">
            <Text
              className="shrink font-sans text-lg font-bold text-ink"
              numberOfLines={1}
            >
              {pro.firstname} {pro.lastname}
            </Text>
            <Check verified={pro.isVerified} size="sm" />
            <View className="ml-auto">
              <FavoriteHeart
                active={isProfessionalFavorite(pro.uuid)}
                onPress={() => toggleProfessional(pro.uuid)}
              />
            </View>
          </View>

          {pro.profession ? (
            <Text className="mt-0.5 font-sans text-sm font-medium text-coral" numberOfLines={1}>
              {pro.profession}
            </Text>
          ) : null}

          <View className="mt-1.5 flex-row flex-wrap items-center gap-x-2.5 gap-y-0.5">
            {pro.reviewsCount && pro.reviewsCount > 0 ? (
              <View className="flex-row items-center gap-1">
                <Star color="#ff6a4c" fill="#ff6a4c" size={14} />
                <Text className="font-sans text-xs font-bold text-ink">
                  {pro.rating?.toFixed(1)}
                </Text>
                <Text className="font-sans text-xs text-ink/45">
                  ({pro.reviewsCount})
                </Text>
              </View>
            ) : (
              <Text className="font-sans text-xs text-ink/40">Sin reseñas aún</Text>
            )}
            {pro.cityName ? (
              <View className="flex-row items-center gap-0.5">
                <MapPin color="#1e1b2e80" size={12} />
                <Text className="font-sans text-xs text-ink/50">{pro.cityName}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <View className="mt-4 flex-row flex-wrap items-center gap-2">
        <View className="flex-row items-center gap-1.5 rounded-full bg-mist px-3.5 py-2">
          <Briefcase color="#1e1b2e73" size={14} />
          <Text className="font-sans text-xs font-medium text-ink/70">
            {pro.servicesCount}{" "}
            {pro.servicesCount === 1 ? "servicio" : "servicios"} disponible
            {pro.servicesCount === 1 ? "" : "s"}
          </Text>
        </View>
        {pro.hasPromo ? (
          <View className="flex-row items-center gap-1 rounded-full bg-coral px-3 py-2">
            <Tag color="#ffffff" size={13} />
            <Text className="font-sans-bold text-xs text-white">En promo</Text>
          </View>
        ) : null}
      </View>

      <View className="mt-5 flex-row items-center justify-end border-t border-ink/10 pt-4">
        <View className="flex-row items-center gap-1.5 rounded-full bg-ink px-5 py-3">
          <Text className="font-sans text-sm font-bold text-white">Ver perfil</Text>
          <ArrowRight color="#ffffff" size={16} />
        </View>
      </View>
    </Pressable>
  );
};

export default ProfessionalCard;
