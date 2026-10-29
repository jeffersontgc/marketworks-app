import React from "react";
import type { NativeSyntheticEvent } from "react-native";
import { Minus, Plus } from "lucide-react-native";
import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  ViewAnnotation,
  type PressEvent,
} from "@maplibre/maplibre-react-native";
import { View, Text, Pressable } from "@/tw";
import MapAttribution from "@/components/ui/map-attribution";
import { DEFAULT_MAP_CENTER } from "@/utils/data";
import { useMapStyle } from "@/hook/useMapStyle";
import { buildCirclePolygon } from "@/utils/utils";

const INK = "#1e1b2e";
const CORAL = "#ff6a4c";
const MIN_RADIUS = 1;
const MAX_RADIUS = 100;
/** Radio mínimo dibujable: con 0 km el círculo desaparece. */
const MIN_DRAWN_RADIUS_KM = 0.1;

interface ExistingZone {
  latitude: number;
  longitude: number;
  radiusKm: number;
  label?: string | null;
}

interface Props {
  latitude?: number | null;
  longitude?: number | null;
  radiusKm: number;
  onPick: (lat: number, lng: number) => void;
  /** Cambia el radio (km) desde el control flotante. */
  onRadiusChange: (km: number) => void;
  /** Centro inicial del mapa cuando aún no hay punto (ej. ciudad del usuario). */
  initialCenter?: { latitude: number; longitude: number } | null;
  /** Otras zonas ya guardadas, para mostrarlas (en gris) como referencia. */
  existingZones?: ExistingZone[];
}

// Zoom aproximado según el radio a mostrar.
const zoomForRadius = (km: number) =>
  Math.max(4, Math.min(15, Math.round(13 - Math.log2(Math.max(km, 1)))));

const clampRadius = (km: number) => Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, km));

/**
 * Selector de zona de cobertura con MapLibre v11 (tiles OSM, sin Google Maps).
 * El profesional toca el mapa (o arrastra el marcador) para fijar el centro y
 * ajusta el radio con los controles flotantes.
 */
const CoverageMap: React.FC<Props> = ({
  latitude,
  longitude,
  radiusKm,
  onPick,
  onRadiusChange,
  initialCenter,
  existingZones = [],
}) => {
  const mapStyle = useMapStyle();
  const hasPoint = latitude != null && longitude != null;
  const center = hasPoint ? { latitude, longitude } : (initialCenter ?? DEFAULT_MAP_CENTER);

  // v11 entrega el punto como [longitud, latitud] en `nativeEvent.lngLat`.
  const handlePickEvent = (event: NativeSyntheticEvent<PressEvent>) => {
    const [pickedLongitude, pickedLatitude] = event.nativeEvent.lngLat;
    onPick(pickedLatitude, pickedLongitude);
  };

  // Mientras llega el estilo (una vez por sesión) solo el fondo, sin parpadeo.
  if (!mapStyle) return <View className="relative h-full w-full bg-cloud" />;

  return (
    <View className="relative h-full w-full">
      <Map
        style={{ flex: 1 }}
        mapStyle={mapStyle}
        logo={false}
        // El crédito va visible en <MapAttribution />, no tras el botón "i".
        attribution={false}
        onPress={handlePickEvent}
      >
        {/* Solo el encuadre inicial: después el profesional mueve el mapa libremente. */}
        <Camera
          initialViewState={{
            center: [center.longitude, center.latitude],
            zoom: zoomForRadius(radiusKm),
          }}
        />

        {/* Zonas ya guardadas (referencia, gris) */}
        {existingZones.map((zone) => {
          const zoneKey = `zone-${zone.latitude}-${zone.longitude}-${zone.radiusKm}`;
          return (
            <GeoJSONSource
              key={zoneKey}
              id={zoneKey}
              data={buildCirclePolygon(
                zone.longitude,
                zone.latitude,
                Math.max(zone.radiusKm, MIN_DRAWN_RADIUS_KM),
              )}
            >
              <Layer type="fill" id={`${zoneKey}-fill`} paint={{ "fill-color": "rgba(30,27,46,0.06)" }} />
              <Layer
                type="line"
                id={`${zoneKey}-line`}
                paint={{ "line-color": "rgba(30,27,46,0.35)", "line-width": 1 }}
              />
            </GeoJSONSource>
          );
        })}

        {/* Zona activa + marcador arrastrable */}
        {hasPoint ? (
          <>
            <GeoJSONSource
              id="active-zone"
              data={buildCirclePolygon(longitude, latitude, Math.max(radiusKm, MIN_DRAWN_RADIUS_KM))}
            >
              <Layer type="fill" id="active-fill" paint={{ "fill-color": "rgba(255,106,76,0.25)" }} />
              <Layer type="line" id="active-line" paint={{ "line-color": INK, "line-width": 2 }} />
            </GeoJSONSource>

            <ViewAnnotation
              id="center"
              draggable
              lngLat={[longitude, latitude]}
              onDragEnd={handlePickEvent}
            >
              <View
                accessible
                accessibilityLabel="Centro de la zona de cobertura"
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: CORAL,
                  borderWidth: 3,
                  borderColor: "#ffffff",
                }}
              />
            </ViewAnnotation>
          </>
        ) : null}
      </Map>
      <MapAttribution />

      {/* Control flotante de radio */}
      <View className="absolute left-3 top-3 flex-row items-center gap-1 rounded-full border border-ink/10 bg-white p-1">
        <Pressable
          accessibilityLabel="Reducir radio"
          onPress={() => onRadiusChange(clampRadius(radiusKm - 1))}
          disabled={radiusKm <= MIN_RADIUS}
          className="h-8 w-8 items-center justify-center rounded-full active:bg-mist disabled:opacity-40"
        >
          <Minus color={INK} size={16} />
        </Pressable>
        <Text className="min-w-[3.5rem] text-center font-sans text-sm font-bold text-ink">
          {radiusKm} km
        </Text>
        <Pressable
          accessibilityLabel="Aumentar radio"
          onPress={() => onRadiusChange(clampRadius(radiusKm + 1))}
          disabled={radiusKm >= MAX_RADIUS}
          className="h-8 w-8 items-center justify-center rounded-full active:bg-mist disabled:opacity-40"
        >
          <Plus color={INK} size={16} />
        </Pressable>
      </View>
    </View>
  );
};

export default CoverageMap;
