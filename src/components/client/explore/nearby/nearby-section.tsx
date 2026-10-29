import React from "react";
import { ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Expand } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import Button from "@/components/ui/button";
import { useAuth } from "@/context/auth";
import { NEARBY_LIST_PREVIEW_COUNT } from "@/utils/data";
import { buildFullMapHref } from "./nearby.helpers";
import { useExploreOrigin } from "./use-explore-origin";
import { useNearbyProfessionals } from "./use-nearby-professionals";
import NearbyMap from "./nearby-map";
import NearbyFilterChips from "./nearby-filter-chips";
import NearbyPreviewCard from "./nearby-preview-card";
import NearbyProRow from "./nearby-pro-row";
import NearbyEmptyState from "./nearby-empty-state";
import TrendingStrip from "./trending-strip";
import OriginPill from "./origin-pill";
import OriginPicker from "./origin-picker";

interface NearbySectionProps {
  onOpenProfessional: (uuid: string) => void;
  onOpenWork: (workUuid: string) => void;
}

/**
 * Cabecera de Explorar: mapa "cerca de usted" + filtros rápidos + tendencias
 * + los más cercanos. El mapa completo (con gestos) abre en su propia pantalla.
 */
const NearbySection: React.FC<NearbySectionProps> = ({ onOpenProfessional, onOpenWork }) => {
  const router = useRouter();
  const { user } = useAuth();
  const location = useExploreOrigin();
  const nearby = useNearbyProfessionals(location.origin, { isPaused: location.isLocating });
  const [isPickerOpen, setIsPickerOpen] = React.useState<boolean>(false);

  const previewItems = nearby.professionals.slice(0, NEARBY_LIST_PREVIEW_COUNT);
  const hasMore = nearby.professionals.length > previewItems.length;

  const handleOpenFullMap = () =>
    router.push(buildFullMapHref(location.origin, nearby.radiusKm, nearby.activeFilters) as never);

  const handleUseCurrentLocation = async () => {
    await location.locateWithGps();
    setIsPickerOpen(false);
  };

  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between gap-3">
        <Text className="font-display text-lg text-ink">Cerca de usted</Text>
        <OriginPill
          origin={location.origin}
          isLocating={location.isLocating}
          onPress={() => setIsPickerOpen(true)}
        />
      </View>

      <NearbyFilterChips
        activeFilters={nearby.activeFilters}
        radiusKm={nearby.radiusKm}
        onToggleFilter={nearby.toggleFilter}
        onChangeRadius={nearby.setRadiusKm}
      />

      <View className="h-72 overflow-hidden rounded-3xl border border-ink/10 bg-cloud">
        <NearbyMap
          origin={location.origin}
          radiusKm={nearby.radiusKm}
          professionals={nearby.professionals}
          selectedUuid={nearby.selected?.professional.uuid ?? null}
          onSelect={nearby.selectProfessional}
          isInteractive={false}
        />
        <Pressable
          onPress={handleOpenFullMap}
          accessibilityRole="button"
          accessibilityLabel="Abrir el mapa completo"
          className="absolute right-3 top-3 min-h-[40px] flex-row items-center gap-1.5 rounded-full bg-white px-3 active:opacity-80"
        >
          <Expand color="#1e1b2e" size={15} />
          <Text className="font-sans-bold text-[13px] text-ink">Ampliar</Text>
        </Pressable>
        {nearby.isRefreshing ? (
          <View className="absolute left-3 top-3 h-10 w-10 items-center justify-center rounded-full bg-white">
            <ActivityIndicator size="small" color="#ff6a4c" />
          </View>
        ) : null}
        {nearby.selected ? (
          <NearbyPreviewCard
            item={nearby.selected}
            onOpen={onOpenProfessional}
            onClose={() => nearby.selectProfessional(null)}
          />
        ) : null}
      </View>

      <TrendingStrip cityUuid={user?.city?.uuid} cityName={user?.city?.name} onSelectWork={onOpenWork} />

      {previewItems.length > 0 ? (
        <View className="gap-2">
          {previewItems.map((item) => (
            <NearbyProRow key={item.professional.uuid} item={item} onPress={onOpenProfessional} />
          ))}
          {hasMore ? (
            <Button variant="secondary" onPress={handleOpenFullMap}>
              {`Ver los ${nearby.professionals.length} cerca de usted`}
            </Button>
          ) : null}
        </View>
      ) : (
        <NearbyEmptyState
          isLoading={nearby.isLoading || location.isLocating}
          error={nearby.error}
          radiusKm={nearby.radiusKm}
          hasFilters={nearby.activeFilters.size > 0}
          onRetry={() => void nearby.refetch()}
          onExpandRadius={nearby.setRadiusKm}
          onClearFilters={nearby.clearFilters}
        />
      )}

      <OriginPicker
        open={isPickerOpen}
        origin={location.origin}
        addresses={location.addresses}
        isLocating={location.isLocating}
        onClose={() => setIsPickerOpen(false)}
        onUseCurrentLocation={() => void handleUseCurrentLocation()}
        onChooseAddress={location.chooseAddress}
      />
    </View>
  );
};

export default NearbySection;
