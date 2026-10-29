import React from "react";
import { Compass, Heart, Tag, type LucideIcon } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import type { PromotionsTab } from "./promotions.types";

const EMPTY_COPY: Record<PromotionsTab, { icon: LucideIcon; title: string; text: string }> = {
  favorites: {
    icon: Heart,
    title: "Aún no tiene favoritos con promoción",
    text: "Toque el corazón en un profesional o servicio y sus promociones aparecerán aquí primero.",
  },
  nearby: {
    icon: Tag,
    title: "No hay promociones cerca",
    text: "Vuelva pronto: los profesionales de su zona publican descuentos por tiempo limitado.",
  },
};

interface PromotionsEmptyStateProps {
  tab: PromotionsTab;
  onExplore: () => void;
}

/** Sin promos en la pestaña: explica por qué y lleva a Explorar. */
const PromotionsEmptyState: React.FC<PromotionsEmptyStateProps> = ({ tab, onExplore }) => {
  const { icon: Icon, title, text } = EMPTY_COPY[tab];
  return (
    <View className="items-center rounded-[20px] border-[1.5px] border-dashed border-ink/10 bg-white p-[18px]">
      <View className="mb-2 h-11 w-11 items-center justify-center rounded-[14px] bg-coral-soft">
        <Icon color="#f2552f" size={22} />
      </View>
      <Text className="text-center font-sans-bold text-[14.5px] text-ink">{title}</Text>
      <Text className="mb-3 mt-1 text-center font-sans text-[13px] leading-snug text-ink/60">{text}</Text>
      <Pressable
        onPress={onExplore}
        accessibilityRole="button"
        className="min-h-[40px] flex-row items-center gap-1.5 rounded-xl bg-ink px-3.5 active:opacity-90"
      >
        <Compass color="#ff6a4c" size={15} />
        <Text className="font-sans-bold text-[13.5px] text-white">Explorar profesionales</Text>
      </Pressable>
    </View>
  );
};

export default PromotionsEmptyState;
