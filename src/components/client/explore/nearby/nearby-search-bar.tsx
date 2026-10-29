import React from "react";
import { List, Map as MapIcon, Search, type LucideIcon } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import type { NearbyViewMode } from "./nearby.types";

interface NearbySearchBarProps {
  viewMode: NearbyViewMode;
  onChangeViewMode: (viewMode: NearbyViewMode) => void;
  onOpenSearch: () => void;
}

const VIEW_MODE_OPTIONS: { value: NearbyViewMode; label: string; icon: LucideIcon }[] = [
  { value: "map", label: "Mapa", icon: MapIcon },
  { value: "list", label: "Lista", icon: List },
];

const BAR_SHADOW = {
  elevation: 6,
  shadowColor: "#1e1b2e",
  shadowOpacity: 0.25,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 10 },
};
const ACTIVE_SEGMENT_SHADOW = {
  elevation: 1,
  shadowColor: "#000000",
  shadowOpacity: 0.12,
  shadowRadius: 2,
  shadowOffset: { width: 0, height: 1 },
};

/** Buscador flotante: abre la búsqueda avanzada; a la derecha, Mapa | Lista. */
const NearbySearchBar: React.FC<NearbySearchBarProps> = ({
  viewMode,
  onChangeViewMode,
  onOpenSearch,
}) => (
  <View className="min-h-[52px] flex-row items-center gap-2.5 rounded-2xl bg-white pl-3.5 pr-1.5" style={BAR_SHADOW}>
    <Pressable
      onPress={onOpenSearch}
      accessibilityRole="search"
      accessibilityLabel="Buscar un servicio"
      className="min-h-[48px] flex-1 flex-row items-center gap-2.5"
    >
      <Search color="#1e1b2e7a" size={19} />
      <Text className="flex-1 font-sans text-[15px] text-ink/45" numberOfLines={1}>
        ¿Qué servicio busca?
      </Text>
    </Pressable>
    <View className="flex-row rounded-xl bg-cloud p-[3px]" accessibilityRole="tablist" accessibilityLabel="Vista">
      {VIEW_MODE_OPTIONS.map(({ value, label, icon: Icon }) => {
        const isActive = value === viewMode;
        return (
          <Pressable
            key={value}
            onPress={() => onChangeViewMode(value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            className={`min-h-[36px] flex-row items-center gap-1 rounded-[10px] px-2.5 ${isActive ? "bg-white" : ""}`}
            style={isActive ? ACTIVE_SEGMENT_SHADOW : undefined}
          >
            <Icon color="#1e1b2e" size={15} />
            <Text className="font-sans-bold text-[12.5px] text-ink">{label}</Text>
          </Pressable>
        );
      })}
    </View>
  </View>
);

export default NearbySearchBar;
