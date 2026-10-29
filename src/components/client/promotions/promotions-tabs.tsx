import React from "react";
import { Heart, MapPin, type LucideIcon } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import type { PromotionsTab } from "./promotions.types";

const TAB_OPTIONS: { value: PromotionsTab; label: string; icon: LucideIcon }[] = [
  { value: "nearby", label: "Cerca de usted", icon: MapPin },
  { value: "favorites", label: "Mis favoritos", icon: Heart },
];

interface PromotionsTabsProps {
  activeTab: PromotionsTab;
  counts: Record<PromotionsTab, number>;
  onChange: (tab: PromotionsTab) => void;
}

/** "Cerca de usted (5) | Mis favoritos (3)": se sabe cuántas hay sin entrar. */
const PromotionsTabs: React.FC<PromotionsTabsProps> = ({ activeTab, counts, onChange }) => (
  <View className="flex-row rounded-2xl border border-ink/[0.06] bg-white p-1" accessibilityRole="tablist">
    {TAB_OPTIONS.map(({ value, label, icon: Icon }) => {
      const isActive = value === activeTab;
      return (
        <Pressable
          key={value}
          onPress={() => onChange(value)}
          accessibilityRole="tab"
          accessibilityState={{ selected: isActive }}
          accessibilityLabel={`${label}, ${counts[value]} promociones`}
          className={`min-h-[42px] flex-1 flex-row items-center justify-center gap-1.5 rounded-xl ${
            isActive ? "bg-ink" : ""
          }`}
        >
          <Icon color={isActive ? "#ff6a4c" : "#1e1b2e9e"} size={16} />
          <Text className={`font-sans-bold text-[13.5px] ${isActive ? "text-white" : "text-ink/60"}`}>
            {label}
          </Text>
          <View className={`rounded-full px-[7px] py-px ${isActive ? "bg-white/15" : "bg-cloud"}`}>
            <Text className={`font-sans-bold text-[11px] ${isActive ? "text-white" : "text-ink/60"}`}>
              {counts[value]}
            </Text>
          </View>
        </Pressable>
      );
    })}
  </View>
);

export default PromotionsTabs;
