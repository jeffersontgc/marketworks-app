import React from "react";
import { View, Text, Pressable } from "@/tw";
import ServicePhoto from "@/components/ui/service-photo";
import { formatCordoba } from "@/utils/utils";
import DiscountBadge from "./discount-badge";
import PromoEndsLabel from "./promo-ends-label";
import type { PromotionItem, PromotionsTab } from "./promotions.types";

const KICKER_BY_TAB: Record<PromotionsTab, string> = {
  nearby: "Mejor oferta cerca",
  favorites: "Mejor oferta de sus favoritos",
};

interface BestPromotionCardProps {
  promotion: PromotionItem;
  tab: PromotionsTab;
  onOpen: (serviceUuid: string) => void;
}

/** La de mayor descuento, en grande, arriba de cada pestaña. */
const BestPromotionCard: React.FC<BestPromotionCardProps> = ({ promotion, tab, onOpen }) => {
  const { service } = promotion;
  const professionalName = `${service.professional.firstname} ${service.professional.lastname}`;
  const meta =
    promotion.distanceKm != null ? `${professionalName} · ${promotion.distanceKm} km` : professionalName;

  return (
    <Pressable
      onPress={() => onOpen(service.uuid)}
      accessibilityRole="button"
      accessibilityLabel={`${KICKER_BY_TAB[tab]}: ${service.title}, ${promotion.discountPercent}% de descuento`}
      className="overflow-hidden rounded-3xl bg-ink active:opacity-95"
    >
      <View className="h-[140px]">
        <ServicePhoto uri={service.photo} fill />
        <View className="absolute left-3 top-3">
          <DiscountBadge percent={promotion.discountPercent} size="md" />
        </View>
        <View className="absolute right-3 top-3 rounded-full bg-ink/75 px-2.5 py-1">
          <Text className="font-sans-bold text-[11px] uppercase tracking-[1.2px] text-coral">
            {KICKER_BY_TAB[tab]}
          </Text>
        </View>
      </View>
      <View className="px-4 pb-4 pt-3.5">
        <Text className="font-display text-[19px] text-white" numberOfLines={2}>
          {service.title}
        </Text>
        <Text className="mt-0.5 font-sans text-[13px] text-white/75" numberOfLines={1}>
          {meta}
        </Text>
        <View className="mt-3 flex-row items-center justify-between gap-2">
          <View className="flex-row items-baseline gap-1.5">
            {service.effectivePrice != null ? (
              <Text className="font-display text-[19px] text-white">{formatCordoba(service.effectivePrice)}</Text>
            ) : null}
            {service.basePrice != null ? (
              <Text className="font-sans-medium text-[12.5px] text-white/55 line-through">
                {formatCordoba(service.basePrice)}
              </Text>
            ) : null}
          </View>
          <PromoEndsLabel promoEndAt={service.promoEndAt} isOnDark />
        </View>
      </View>
    </Pressable>
  );
};

export default BestPromotionCard;
