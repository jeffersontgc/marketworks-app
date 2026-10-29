import React from "react";
import { ActivityIndicator, FlatList } from "react-native";
import type { ApolloError } from "@apollo/client";
import { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Animated } from "@/tw/animated";
import { View, Text, Pressable } from "@/tw";
import {
  NEARBY_RADIUS_MAX_KM,
  NEARBY_RADIUS_MIN_KM,
  NEARBY_SHEET_COLLAPSED_HEIGHT,
} from "@/utils/data";
import NearbyProRow from "./nearby-pro-row";
import NearbyEmptyState from "./nearby-empty-state";
import RadiusSlider from "./radius-slider";
import TrendingStrip from "./trending-strip";
import type { NearbyProfessional } from "./nearby.types";

const SHEET_ANIMATION_MS = 280;
const SHEET_SHADOW = {
  elevation: 12,
  shadowColor: "#1e1b2e",
  shadowOpacity: 0.25,
  shadowRadius: 15,
  shadowOffset: { width: 0, height: -10 },
};

interface NearbySheetProps {
  professionals: NearbyProfessional[];
  selectedUuid: string | null;
  onPressRow: (item: NearbyProfessional) => void;
  radiusKm: number;
  onChangeRadius: (radiusKm: number) => void;
  cityUuid?: string | null;
  onSelectWork: (workUuid: string) => void;
  /** Alto desplegada: hasta debajo del buscador y los filtros. */
  expandedHeight: number;
  isLoading: boolean;
  isRefreshing: boolean;
  error?: ApolloError;
  hasFilters: boolean;
  onRetry: () => void;
  /** Secciones de descubrimiento, al final de la lista. */
  footer: React.ReactNode;
}

const extractProfessionalKey = (item: NearbyProfessional) => item.professional.uuid;

/** Hoja inferior: cuántos hay, radio, tendencias y la lista por distancia. */
const NearbySheet: React.FC<NearbySheetProps> = ({
  professionals,
  selectedUuid,
  onPressRow,
  radiusKm,
  onChangeRadius,
  cityUuid,
  onSelectWork,
  expandedHeight,
  isLoading,
  isRefreshing,
  error,
  hasFilters,
  onRetry,
  footer,
}) => {
  const [isExpanded, setIsExpanded] = React.useState<boolean>(false);
  const listRef = React.useRef<FlatList<NearbyProfessional>>(null);
  const height = useSharedValue<number>(NEARBY_SHEET_COLLAPSED_HEIGHT);
  const animatedStyle = useAnimatedStyle(() => ({ height: height.value }));

  const handleToggle = () => {
    const nextIsExpanded = !isExpanded;
    setIsExpanded(nextIsExpanded);
    const targetHeight = nextIsExpanded
      ? Math.max(expandedHeight, NEARBY_SHEET_COLLAPSED_HEIGHT)
      : NEARBY_SHEET_COLLAPSED_HEIGHT;
    height.set(withTiming(targetHeight, { duration: SHEET_ANIMATION_MS }));
  };

  // Al tocar un pin, su fila sube a la vista dentro de la hoja.
  const selectedIndex = professionals.findIndex((item) => item.professional.uuid === selectedUuid);
  React.useEffect(() => {
    if (selectedIndex < 0) return;
    listRef.current?.scrollToIndex({ index: selectedIndex, animated: true, viewPosition: 0.2 });
  }, [selectedIndex]);

  const title = professionals.length === 1 ? "1 cerca de usted" : `${professionals.length} cerca de usted`;

  return (
    <Animated.View
      className="absolute bottom-0 left-0 right-0 rounded-t-[26px] bg-white"
      style={[SHEET_SHADOW, animatedStyle]}
    >
      <Pressable
        onPress={handleToggle}
        accessibilityRole="button"
        accessibilityLabel={isExpanded ? "Contraer lista" : "Expandir lista"}
        className="w-full items-center pb-1 pt-2.5"
      >
        <View className="h-[5px] w-10 rounded-full bg-ink/10" />
      </Pressable>

      <View className="flex-row items-center justify-between px-[18px] pb-2">
        <Text className="font-display text-lg text-ink">{title}</Text>
        <View className="flex-row items-center gap-1.5">
          {isRefreshing ? <ActivityIndicator size="small" color="#ff6a4c" /> : null}
          <Text className="font-sans text-[12.5px] text-ink/60">Ordenados por distancia</Text>
        </View>
      </View>

      <RadiusSlider
        valueKm={radiusKm}
        minKm={NEARBY_RADIUS_MIN_KM}
        maxKm={NEARBY_RADIUS_MAX_KM}
        onChangeEnd={onChangeRadius}
      />
      <TrendingStrip cityUuid={cityUuid} onSelectWork={onSelectWork} />

      <FlatList
        ref={listRef}
        data={professionals}
        keyExtractor={extractProfessionalKey}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 10 }}
        renderItem={({ item }) => (
          <NearbyProRow
            item={item}
            isSelected={item.professional.uuid === selectedUuid}
            onPress={onPressRow}
          />
        )}
        // Si la fila aún no se midió, se baja por estimación y se reintenta.
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          listRef.current?.scrollToOffset({ offset: index * averageItemLength, animated: true });
        }}
        ListEmptyComponent={
          <NearbyEmptyState
            isLoading={isLoading}
            error={error}
            radiusKm={radiusKm}
            hasFilters={hasFilters}
            onRetry={onRetry}
          />
        }
        ListFooterComponent={<>{footer}</>}
      />
    </Animated.View>
  );
};

export default NearbySheet;
