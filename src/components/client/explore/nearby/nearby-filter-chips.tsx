import React from "react";
import { ScrollView } from "react-native";
import { Text, Pressable } from "@/tw";
import { NEARBY_FILTER_OPTIONS } from "@/utils/data";
import type { NearbyFilterKey } from "./nearby.types";

interface NearbyFilterChipsProps {
  activeFilters: ReadonlySet<NearbyFilterKey>;
  onToggleFilter: (key: NearbyFilterKey) => void;
}

const CHIP_SHADOW = {
  elevation: 3,
  shadowColor: "#1e1b2e",
  shadowOpacity: 0.2,
  shadowRadius: 5,
  shadowOffset: { width: 0, height: 4 },
};

/** Los 4 filtros rápidos, flotando sobre el mapa bajo el buscador. */
const NearbyFilterChips: React.FC<NearbyFilterChipsProps> = ({ activeFilters, onToggleFilter }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={{ gap: 8, paddingTop: 10, paddingBottom: 6 }}
  >
    {NEARBY_FILTER_OPTIONS.map(({ key, label, icon: Icon }) => {
      const isActive = activeFilters.has(key);
      return (
        <Pressable
          key={key}
          onPress={() => onToggleFilter(key)}
          accessibilityRole="button"
          accessibilityState={{ selected: isActive }}
          className={`min-h-[40px] flex-row items-center gap-1.5 rounded-full border px-3.5 active:opacity-80 ${
            isActive ? "border-ink bg-ink" : "border-ink/10 bg-white"
          }`}
          style={CHIP_SHADOW}
        >
          <Icon color={isActive ? "#ff6a4c" : "#1e1b2e"} size={15} strokeWidth={1.75} />
          <Text className={`font-sans-medium text-[13px] ${isActive ? "text-white" : "text-ink"}`}>
            {label}
          </Text>
        </Pressable>
      );
    })}
  </ScrollView>
);

export default NearbyFilterChips;
