import React from "react";
import { ScrollView } from "react-native";
import { View, Text, Pressable } from "@/tw";
import type { SelectOption } from "./types";

interface CategoryChipProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

/** Chip individual de oficio. Vive fuera de `CategoryChips` para no recrearse en cada render. */
const CategoryChip: React.FC<CategoryChipProps> = ({ label, isActive, onPress }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityState={{ selected: isActive }}
    className={`rounded-full border px-4 py-2 active:opacity-80 ${
      isActive ? "border-coral bg-coral" : "border-ink/10 bg-white"
    }`}
  >
    <Text
      className={`font-sans-medium text-sm ${isActive ? "text-white" : "text-ink/70"}`}
    >
      {label}
    </Text>
  </Pressable>
);

interface Props {
  options: SelectOption[];
  active: string;
  onSelect: (value: string) => void;
}

/** Chips horizontales de oficios para filtrar rápido en Explorar. */
const CategoryChips: React.FC<Props> = ({ options, active, onSelect }) => {
  if (options.length === 0) return null;

  return (
    <View className="gap-2.5">
      <Text className="font-display text-lg text-ink">Categorías</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingRight: 4 }}
      >
        <CategoryChip label="Todos" isActive={active === ""} onPress={() => onSelect("")} />
        {options.map((option) => (
          <CategoryChip
            key={option.value}
            label={option.label}
            isActive={active === option.value}
            onPress={() => onSelect(option.value)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

export default CategoryChips;
