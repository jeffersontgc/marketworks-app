import React from "react";
import { Star, MapPin, Tag } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { getInitials } from "@/utils/utils";
import Check from "@/components/ui/check";

export interface MiniPro {
  uuid: string;
  firstname: string;
  lastname: string;
  pictureProfile?: string | null;
  isVerified?: boolean | null;
  rating?: number | null;
  reviewsCount?: number | null;
  cityName?: string | null;
  profession?: string | null;
  hasPromo?: boolean | null;
}

interface Props {
  pro: MiniPro;
  onPress: (uuid: string) => void;
}

/** Card compacta horizontal de un profesional para carruseles (mejor calificados / cerca). */
const ProMiniCard: React.FC<Props> = ({ pro, onPress }) => (
  <Pressable
    onPress={() => onPress(pro.uuid)}
    style={{ width: 244 }}
    className="flex-row items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3 active:opacity-90"
  >
    <View className="h-14 w-14 items-center justify-center overflow-hidden rounded-xl bg-ink">
      {pro.pictureProfile ? (
        <Image source={pro.pictureProfile} style={{ width: 56, height: 56 }} />
      ) : (
        <Text className="font-display text-base text-white">
          {getInitials(pro.firstname, pro.lastname) || "?"}
        </Text>
      )}
    </View>

    <View className="flex-1">
      <View className="flex-row items-center gap-1">
        <Text className="shrink font-sans-bold text-sm text-ink" numberOfLines={1}>
          {pro.firstname} {pro.lastname}
        </Text>
        <Check verified={pro.isVerified} size="sm" />
      </View>

      {pro.profession ? (
        <Text className="mt-0.5 font-sans text-xs text-coral" numberOfLines={1}>
          {pro.profession}
        </Text>
      ) : null}

      <View className="mt-1 flex-row items-center gap-2">
        {pro.reviewsCount && pro.reviewsCount > 0 ? (
          <View className="flex-row items-center gap-1">
            <Star color="#ff6a4c" fill="#ff6a4c" size={12} />
            <Text className="font-sans-bold text-xs text-ink">
              {pro.rating?.toFixed(1)}
            </Text>
            <Text className="font-sans text-xs text-ink/45">
              ({pro.reviewsCount})
            </Text>
          </View>
        ) : null}
        {pro.cityName ? (
          <View className="flex-row items-center gap-0.5">
            <MapPin color="#1e1b2e80" size={11} />
            <Text className="font-sans text-xs text-ink/50" numberOfLines={1}>
              {pro.cityName}
            </Text>
          </View>
        ) : null}
      </View>

      {pro.hasPromo ? (
        <View className="mt-1.5 flex-row items-center gap-1 self-start rounded-full bg-coral px-2 py-0.5">
          <Tag color="#ffffff" size={10} />
          <Text className="font-sans-bold text-[10px] text-white">En promo</Text>
        </View>
      ) : null}
    </View>
  </Pressable>
);

export default ProMiniCard;
