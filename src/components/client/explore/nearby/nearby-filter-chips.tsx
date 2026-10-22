import React from "react";
import { ScrollView } from "react-native";
import { View, Text, Pressable } from "@/tw";
import { NEARBY_FILTER_OPTIONS, NEARBY_RADIUS_OPTIONS_KM } from "@/utils/data";
import type { NearbyFilterKey } from "./nearby.types";

interface NearbyFilterChipsProps {
  activeFilters: ReadonlySet<NearbyFilterKey>;
  radiusKm: number;
  onToggleFilter: (key: NearbyFilterKey) => void;
  onChangeRadius: (radiusKm: number) => void;
}

/** 4 filtros rápidos siempre visibles + el radio de búsqueda en km. */
const NearbyFilterChips: React.FC<NearbyFilterChipsProps> = ({
  activeFilters,
  radiusKm,
  onToggleFilter,
  onChangeRadius,
}) => (
  <View className="gap-2.5">
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingRight: 4 }}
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
          >
            <Icon color={isActive ? "#ff6a4c" : "#1e1b2e"} size={15} strokeWidth={1.75} />
            <Text className={`font-sans-medium text-[13px] ${isActive ? "text-white" : "text-ink"}`}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>

    <View className="flex-row items-center gap-2" accessibilityRole="radiogroup" accessibilityLabel="Radio de búsqueda">
      <Text className="font-sans-medium text-[13px] text-ink/60">Dentro de</Text>
      {NEARBY_RADIUS_OPTIONS_KM.map((option) => {
        const isSelected = option === radiusKm;
        return (
          <Pressable
            key={option}
            onPress={() => onChangeRadius(option)}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={`${option} kilómetros`}
            hitSlop={4}
            className={`min-h-[36px] min-w-[52px] items-center justify-center rounded-xl px-2.5 active:opacity-80 ${
              isSelected ? "bg-coral" : "bg-white"
            }`}
          >
            <Text className={`font-sans-bold text-[13px] ${isSelected ? "text-white" : "text-ink"}`}>
              {option} km
            </Text>
          </Pressable>
        );
      })}
    </View>
  </View>
);

export default NearbyFilterChips;
