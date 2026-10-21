import React from "react";
import { Search, SlidersHorizontal } from "lucide-react-native";
import { View, Text, Pressable, TextInput } from "@/tw";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onOpenFilters: () => void;
  onSubmit?: () => void;
  autoFocus?: boolean;
  activeFiltersCount?: number;
}

/** Buscador de servicios + botón de filtros, compartido por descubrimiento y búsqueda. */
const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onOpenFilters,
  onSubmit,
  autoFocus,
  activeFiltersCount = 0,
}) => (
  <View className="flex-row items-center gap-2">
    <View className="flex-1 flex-row items-center gap-2 rounded-2xl border border-ink/15 bg-white px-3">
      <Search color="#1e1b2e66" size={18} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        autoFocus={autoFocus}
        placeholder="Buscar servicio…"
        placeholderTextColor="#1e1b2e66"
        accessibilityLabel="Buscar servicio"
        className="min-h-[46px] flex-1 font-sans text-base text-ink"
      />
    </View>
    <Pressable
      onPress={onOpenFilters}
      accessibilityRole="button"
      accessibilityLabel={
        activeFiltersCount > 0
          ? `Filtros, ${activeFiltersCount} aplicados`
          : "Abrir filtros"
      }
      className="h-[46px] flex-row items-center gap-1.5 rounded-2xl border border-ink/15 bg-white px-3 active:opacity-80"
    >
      <SlidersHorizontal color="#1e1b2e" size={18} />
      {activeFiltersCount > 0 && (
        <View className="h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1">
          <Text className="font-sans-bold text-xs text-white">{activeFiltersCount}</Text>
        </View>
      )}
    </Pressable>
  </View>
);

export default SearchBar;
