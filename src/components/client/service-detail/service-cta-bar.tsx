import React from "react";
import { MessageSquare } from "lucide-react-native";
import { View, Text } from "@/tw";
import { formatCordoba, formatPrice, getDiscountPercent } from "@/utils/utils";
import Button from "@/components/ui/button";
import type { ServiceDetail } from "./types";

interface ServiceCtaBarProps {
  service: ServiceDetail;
  onContact: () => void;
}

/** Barra fija inferior: precio (con promo si está vigente) + "Contactar". */
const ServiceCtaBar: React.FC<ServiceCtaBarProps> = ({ service, onContact }) => {
  const discount = getDiscountPercent(service.basePrice, service.effectivePrice);
  const hasActivePromo =
    !!service.promoActive && service.effectivePrice != null && discount > 0;

  return (
    <View className="absolute bottom-0 left-0 right-0 flex-row items-center justify-between gap-4 border-t border-ink/10 bg-white px-5 pb-6 pt-3">
      {hasActivePromo && service.basePrice != null && service.effectivePrice != null ? (
        <View>
          <View className="flex-row items-center gap-2">
            <Text className="font-sans text-xs text-ink/45 line-through">
              {formatCordoba(service.basePrice)}
            </Text>
            <View className="rounded-full bg-coral px-2 py-0.5">
              <Text className="font-sans-bold text-[10px] text-white">-{discount}%</Text>
            </View>
          </View>
          <Text className="font-display text-xl text-coral">
            {formatCordoba(service.effectivePrice)}
          </Text>
        </View>
      ) : (
        <View>
          <Text className="font-sans text-xs text-ink/45">Desde</Text>
          <Text className="font-display text-xl text-ink">{formatPrice(service)}</Text>
        </View>
      )}

      <Button onPress={onContact}>
        <MessageSquare color="#ffffff" size={18} />
        <Text className="font-sans-bold text-base text-white">Contactar</Text>
      </Button>
    </View>
  );
};

export default ServiceCtaBar;
