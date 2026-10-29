import React from "react";
import { ActivityIndicator, type LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LocateFixed } from "lucide-react-native";
import { View, Pressable } from "@/tw";
import MapAttribution from "@/components/ui/map-attribution";
import { useAuth } from "@/context/auth";
import { NEARBY_SHEET_COLLAPSED_HEIGHT } from "@/utils/data";
import { useExploreOrigin } from "./use-explore-origin";
import { useNearbyProfessionals } from "./use-nearby-professionals";
import NearbyMap from "./nearby-map";
import NearbySearchBar from "./nearby-search-bar";
import NearbyFilterChips from "./nearby-filter-chips";
import NearbySheet from "./nearby-sheet";
import NearbyListView from "./nearby-list-view";
import OriginPicker from "./origin-picker";
import type { NearbyProfessional, NearbyViewMode } from "./nearby.types";

/** Separación entre la hoja y los controles que flotan justo encima. */
const ABOVE_SHEET_GAP = 12;
const EXPANDED_SHEET_GAP = 8;
const FLOATING_SHADOW = {
  elevation: 5,
  shadowColor: "#1e1b2e",
  shadowOpacity: 0.25,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 4 },
};

interface NearbyExplorerProps {
  onOpenProfessional: (uuid: string) => void;
  onOpenWork: (workUuid: string) => void;
  onOpenSearch: () => void;
  /** Secciones de descubrimiento que van al final de la hoja. */
  sheetFooter: React.ReactNode;
}

/**
 * Explorar (propuesta B): mapa a pantalla completa con el buscador y los
 * filtros flotando arriba, y la hoja con los cercanos abajo. Mapa | Lista
 * cambia la hoja por tarjetas.
 */
const NearbyExplorer: React.FC<NearbyExplorerProps> = ({
  onOpenProfessional,
  onOpenWork,
  onOpenSearch,
  sheetFooter,
}) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const location = useExploreOrigin();
  const nearby = useNearbyProfessionals(location.origin, { isPaused: location.isLocating });
  const [viewMode, setViewMode] = React.useState<NearbyViewMode>("map");
  const [isPickerOpen, setIsPickerOpen] = React.useState<boolean>(false);
  const [overlayHeight, setOverlayHeight] = React.useState<number>(0);
  const [screenHeight, setScreenHeight] = React.useState<number>(0);

  const selectedUuid = nearby.selected?.professional.uuid ?? null;
  const isMapMode = viewMode === "map";
  const hasFilters = nearby.activeFilters.size > 0;

  // Pin: el primer toque lo resalta (y su fila); el segundo abre el perfil.
  const handleSelectPin = (uuid: string | null) => {
    if (uuid && uuid === selectedUuid) onOpenProfessional(uuid);
    else nearby.selectProfessional(uuid);
  };

  // Fila: el primer toque la resalta y centra su pin; el segundo abre el perfil.
  const handlePressRow = (item: NearbyProfessional) => {
    if (item.professional.uuid === selectedUuid) onOpenProfessional(item.professional.uuid);
    else nearby.focusProfessional(item);
  };

  const handleUseCurrentLocation = async () => {
    await location.locateWithGps();
    setIsPickerOpen(false);
  };

  return (
    <View
      className="flex-1 bg-cloud"
      onLayout={(event: LayoutChangeEvent) => setScreenHeight(event.nativeEvent.layout.height)}
    >
      <StatusBar style="dark" />

      <View className="absolute inset-0">
        <NearbyMap
          origin={location.origin}
          radiusKm={nearby.radiusKm}
          professionals={nearby.professionals}
          selectedUuid={selectedUuid}
          onSelect={handleSelectPin}
          topInset={overlayHeight}
          bottomInset={NEARBY_SHEET_COLLAPSED_HEIGHT}
          focusRequest={nearby.focusRequest}
        />
      </View>

      {isMapMode ? (
        <>
          <MapAttribution bottomOffset={NEARBY_SHEET_COLLAPSED_HEIGHT + 6} />
          <Pressable
            onPress={() => setIsPickerOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Buscando desde ${location.origin.label}. Cambiar ubicación`}
            className="absolute right-3.5 h-11 w-11 items-center justify-center rounded-full bg-white active:opacity-80"
            style={[FLOATING_SHADOW, { bottom: NEARBY_SHEET_COLLAPSED_HEIGHT + ABOVE_SHEET_GAP }]}
          >
            {location.isLocating ? (
              <ActivityIndicator size="small" color="#2f6bff" />
            ) : (
              <LocateFixed color="#2f6bff" size={20} />
            )}
          </Pressable>
          <NearbySheet
            professionals={nearby.professionals}
            selectedUuid={selectedUuid}
            onPressRow={handlePressRow}
            radiusKm={nearby.radiusKm}
            onChangeRadius={nearby.setRadiusKm}
            cityUuid={user?.city?.uuid}
            onSelectWork={onOpenWork}
            expandedHeight={screenHeight - overlayHeight - EXPANDED_SHEET_GAP}
            isLoading={nearby.isLoading || location.isLocating}
            isRefreshing={nearby.isRefreshing}
            error={nearby.error}
            hasFilters={hasFilters}
            onRetry={() => void nearby.refetch()}
            footer={sheetFooter}
          />
        </>
      ) : (
        <NearbyListView
          professionals={nearby.professionals}
          topInset={overlayHeight}
          onOpenProfessional={onOpenProfessional}
          radiusKm={nearby.radiusKm}
          isLoading={nearby.isLoading || location.isLocating}
          error={nearby.error}
          hasFilters={hasFilters}
          onRetry={() => void nearby.refetch()}
        />
      )}

      {/* Buscador + filtros flotando sobre el mapa (o sobre la lista). */}
      <View
        className="absolute left-0 right-0 top-0 px-3.5"
        style={{ paddingTop: insets.top + 8 }}
        onLayout={(event: LayoutChangeEvent) => setOverlayHeight(event.nativeEvent.layout.height)}
        pointerEvents="box-none"
      >
        <NearbySearchBar viewMode={viewMode} onChangeViewMode={setViewMode} onOpenSearch={onOpenSearch} />
        <NearbyFilterChips activeFilters={nearby.activeFilters} onToggleFilter={nearby.toggleFilter} />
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
    </View>
  );
};

export default NearbyExplorer;
