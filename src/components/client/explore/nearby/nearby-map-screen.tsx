import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowLeft, List, Map as MapIcon } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { useGoBack } from "@/hook/useGoBack";
import { useExploreOrigin } from "./use-explore-origin";
import { useNearbyProfessionals } from "./use-nearby-professionals";
import NearbyMap from "./nearby-map";
import NearbyFilterChips from "./nearby-filter-chips";
import NearbyPreviewCard from "./nearby-preview-card";
import NearbyProRow from "./nearby-pro-row";
import NearbyEmptyState from "./nearby-empty-state";
import OriginPill from "./origin-pill";
import OriginPicker from "./origin-picker";
import type { ExploreOrigin, NearbyFilterKey, NearbyProfessional } from "./nearby.types";

type NearbyViewMode = "map" | "list";

interface ViewModeToggleProps {
  viewMode: NearbyViewMode;
  onChange: (viewMode: NearbyViewMode) => void;
}

const VIEW_MODE_OPTIONS: { value: NearbyViewMode; label: string; icon: typeof MapIcon }[] = [
  { value: "map", label: "Mapa", icon: MapIcon },
  { value: "list", label: "Lista", icon: List },
];

const ViewModeToggle: React.FC<ViewModeToggleProps> = ({ viewMode, onChange }) => (
  <View className="flex-row rounded-xl bg-white p-1" accessibilityRole="tablist">
    {VIEW_MODE_OPTIONS.map(({ value, label, icon: Icon }) => {
      const isActive = value === viewMode;
      return (
        <Pressable
          key={value}
          onPress={() => onChange(value)}
          accessibilityRole="tab"
          accessibilityState={{ selected: isActive }}
          className={`min-h-[36px] flex-row items-center gap-1 rounded-lg px-2.5 ${isActive ? "bg-ink" : ""}`}
        >
          <Icon color={isActive ? "#ff6a4c" : "#1e1b2e"} size={15} />
          <Text className={`font-sans-bold text-xs ${isActive ? "text-white" : "text-ink"}`}>{label}</Text>
        </Pressable>
      );
    })}
  </View>
);

const extractProfessionalKey = (item: NearbyProfessional) => item.professional.uuid;

interface NearbyMapScreenProps {
  initialOrigin: ExploreOrigin | null;
  initialRadiusKm?: number;
  initialFilters: Set<NearbyFilterKey>;
}

/** Mapa completo de "cerca de usted": con gestos, lista por distancia y vista Lista. */
const NearbyMapScreen: React.FC<NearbyMapScreenProps> = ({
  initialOrigin,
  initialRadiusKm,
  initialFilters,
}) => {
  const router = useRouter();
  const handleBack = useGoBack("/client/explore");
  const location = useExploreOrigin(initialOrigin ?? undefined);
  const nearby = useNearbyProfessionals(location.origin, {
    radiusKm: initialRadiusKm,
    filters: initialFilters,
    isPaused: location.isLocating,
  });
  const [viewMode, setViewMode] = React.useState<NearbyViewMode>("map");
  const [isPickerOpen, setIsPickerOpen] = React.useState<boolean>(false);

  const openProfessional = React.useCallback(
    (uuid: string) => router.push(`/client/professional/${uuid}`),
    [router],
  );
  const handleUseCurrentLocation = async () => {
    await location.locateWithGps();
    setIsPickerOpen(false);
  };

  const isMapMode = viewMode === "map";
  const selectedUuid = nearby.selected?.professional.uuid ?? null;

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <View className="gap-3 px-4 pb-3 pt-1">
        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            className="h-11 w-11 items-center justify-center rounded-full bg-white active:opacity-80"
          >
            <ArrowLeft color="#1e1b2e" size={20} />
          </Pressable>
          <View className="flex-1 flex-row">
            <OriginPill origin={location.origin} isLocating={location.isLocating} onPress={() => setIsPickerOpen(true)} />
          </View>
          <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
        </View>
        <NearbyFilterChips
          activeFilters={nearby.activeFilters}
          radiusKm={nearby.radiusKm}
          onToggleFilter={nearby.toggleFilter}
          onChangeRadius={nearby.setRadiusKm}
        />
      </View>

      {isMapMode ? (
        <View className="flex-1">
          <NearbyMap
            origin={location.origin}
            radiusKm={nearby.radiusKm}
            professionals={nearby.professionals}
            selectedUuid={selectedUuid}
            onSelect={nearby.selectProfessional}
            isInteractive
          />
          {nearby.selected ? (
            <NearbyPreviewCard
              item={nearby.selected}
              onOpen={openProfessional}
              onClose={() => nearby.selectProfessional(null)}
            />
          ) : null}
        </View>
      ) : null}

      <View className={isMapMode ? "max-h-[38%] rounded-t-3xl bg-cloud" : "flex-1"}>
        <Text className="px-4 pb-2 pt-3 font-sans-bold text-sm text-ink">
          {nearby.professionals.length === 1
            ? "1 profesional cerca"
            : `${nearby.professionals.length} profesionales cerca`}
          <Text className="font-sans text-ink/55"> · por distancia</Text>
        </Text>
        <FlatList
          data={nearby.professionals}
          keyExtractor={extractProfessionalKey}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 8 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <NearbyProRow
              item={item}
              isSelected={item.professional.uuid === selectedUuid}
              onPress={isMapMode ? nearby.selectProfessional : openProfessional}
            />
          )}
          ListEmptyComponent={
            <NearbyEmptyState
              isLoading={nearby.isLoading || location.isLocating}
              error={nearby.error}
              radiusKm={nearby.radiusKm}
              hasFilters={nearby.activeFilters.size > 0}
              onRetry={() => void nearby.refetch()}
              onExpandRadius={nearby.setRadiusKm}
              onClearFilters={nearby.clearFilters}
            />
          }
        />
      </View>

      <OriginPicker
        open={isPickerOpen}
        origin={location.origin}
        addresses={location.addresses}
        isLocating={location.isLocating}
        onClose={() => setIsPickerOpen(false)}
        onUseCurrentLocation={() => void handleUseCurrentLocation()}
        onChooseAddress={location.chooseAddress}
      />
    </SafeAreaView>
  );
};

export default NearbyMapScreen;
