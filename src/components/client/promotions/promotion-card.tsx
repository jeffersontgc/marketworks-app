import React from "react";
import { Heart, Navigation } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import ServicePhoto from "@/components/ui/service-photo";
import Check from "@/components/ui/check";
import { formatCordoba, getInitials } from "@/utils/utils";
import DiscountBadge from "./discount-badge";
import PromoEndsLabel from "./promo-ends-label";
import type { PromotionItem } from "./promotions.types";

interface PromotionCardProps {
  promotion: PromotionItem;
  isFavorite: boolean;
  onOpen: (serviceUuid: string) => void;
}

/**
 * Promo en la lista (propuesta B) con el % sobre la foto, arriba a la
 * izquierda (detalle de la propuesta A). Abajo, distancia y fin de la promo.
 */
const PromotionCard: React.FC<PromotionCardProps> = ({ promotion, isFavorite, onOpen }) => {
  const { service } = promotion;
  const professional = service.professional;
  const professionalName = `${professional.firstname} ${professional.lastname}`;

  return (
    <Pressable
      onPress={() => onOpen(service.uuid)}
      accessibilityRole="button"
      accessibilityLabel={`${service.title}, ${professionalName}, ${promotion.discountPercent}% de descuento`}
      className="overflow-hidden rounded-[20px] border border-ink/[0.06] bg-white active:opacity-90"
    >
      <View className="flex-row items-center gap-3 p-3">
        {/* El % sobresale de la esquina de la foto: el contenedor no recorta. */}
        <View className="h-[72px] w-[72px]">
          <View className="h-[72px] w-[72px] overflow-hidden rounded-2xl">
            <ServicePhoto uri={service.photo} fill />
          </View>
          <View className="absolute -left-1 -top-1.5">
            <DiscountBadge percent={promotion.discountPercent} size="sm" />
          </View>
        </View>

        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-sans-bold text-[14.5px] text-ink" numberOfLines={1}>
            {service.title}
          </Text>
          <View className="flex-row items-center gap-1.5">
            <View className="h-[18px] w-[18px] items-center justify-center overflow-hidden rounded-full bg-ink">
              {professional.pictureProfile ? (
                <Image source={professional.pictureProfile} style={{ width: 18, height: 18 }} />
              ) : (
                <Text className="font-display text-[7px] text-white">
                  {getInitials(professional.firstname, professional.lastname)}
                </Text>
              )}
            </View>
            <Text className="shrink font-sans text-xs text-ink/60" numberOfLines={1}>
              {professionalName}
            </Text>
            <Check verified={professional.isVerified} size="sm" />
          </View>
          <View className="flex-row items-baseline gap-1.5">
            {service.effectivePrice != null ? (
              <Text className="font-display text-base text-ink">{formatCordoba(service.effectivePrice)}</Text>
            ) : null}
            {service.basePrice != null ? (
              <Text className="font-sans-medium text-[12.5px] text-ink/45 line-through">
                {formatCordoba(service.basePrice)}
              </Text>
            ) : null}
          </View>
        </View>

        {isFavorite ? <Heart color="#ff6a4c" fill="#ff6a4c" size={18} /> : null}
      </View>

      <View className="flex-row items-center justify-between border-t border-ink/[0.06] bg-[#fcfbfd] px-3 py-2">
        {promotion.distanceKm != null ? (
          <View className="flex-row items-center gap-1">
            <Navigation color="#1e1b2e9e" size={12} />
            <Text className="font-sans text-xs text-ink/60">{`a ${promotion.distanceKm} km`}</Text>
          </View>
        ) : (
          <View />
        )}
        <PromoEndsLabel promoEndAt={service.promoEndAt} />
      </View>
    </Pressable>
  );
};

export default React.memo(PromotionCard);
