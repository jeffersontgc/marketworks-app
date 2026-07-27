import React from "react";
import { ScrollView } from "react-native";
import { View, Text, Pressable } from "@/tw";
import type { SelectOption } from "./types";

interface Props {
  options: SelectOption[];
  active: string;
  onSelect: (value: string) => void;
}

/** Chips horizontales de oficios para filtrar rápido en Explorar. */
const CategoryChips: React.FC<Props> = ({ options, active, onSelect }) => {
  if (options.length === 0) return null;

  const Chip = ({ value, label }: { value: string; label: string }) => {
    const isActive = active === value;
    return (
      <Pressable
        onPress={() => onSelect(value)}
        className={`rounded-full border px-4 py-2 active:opacity-80 ${
          isActive ? "border-coral bg-coral" : "border-ink/10 bg-white"
        }`}
      >
        <Text
          className={`font-sans-medium text-sm ${
            isActive ? "text-white" : "text-ink/70"
          }`}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View className="gap-2.5">
      <Text className="font-display text-lg text-ink">Categorías</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingRight: 4 }}
      >
        <Chip value="" label="Todos" />
        {options.map((o) => (
          <Chip key={o.value} value={o.value} label={o.label} />
        ))}
      </ScrollView>
    </View>
  );
};

export default CategoryChips;
