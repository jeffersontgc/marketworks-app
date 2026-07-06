import React from "react";
import { Minus, Plus } from "lucide-react-native";
import MapView, { Circle, Marker, type Region } from "react-native-maps";
import { View, Text, Pressable } from "@/tw";

// Centro por defecto: Managua, Nicaragua.
const DEFAULT_CENTER = { latitude: 12.1149, longitude: -86.2362 };
const INK = "#1e1b2e";
const CORAL = "#ff6a4c";
const MIN_RADIUS = 1;
const MAX_RADIUS = 100;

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

/**
 * Selector de zona de cobertura (port del `CoverageMap` web, que usa Leaflet).
 * En RN usamos `react-native-maps`: el profesional toca el mapa para fijar el
 * centro (Marker), y ajusta el radio (Circle) con los controles flotantes.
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
  const hasPoint = latitude != null && longitude != null;
  const center = hasPoint
    ? { latitude: latitude as number, longitude: longitude as number }
    : (initialCenter ?? DEFAULT_CENTER);

  // Aproximación de delta para que el radio quepa cómodamente.
  const delta = Math.max(0.04, (Math.max(radiusKm, 1) / 111) * 3);
  const region: Region = {
    latitude: center.latitude,
    longitude: center.longitude,
    latitudeDelta: delta,
    longitudeDelta: delta,
  };

  const clampRadius = (km: number) =>
    Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, km));

  return (
    <View className="relative h-full w-full">
      <MapView
        style={{ flex: 1 }}
        initialRegion={region}
        onPress={(e) => {
          const { latitude: la, longitude: ln } = e.nativeEvent.coordinate;
          onPick(la, ln);
        }}
      >
        {existingZones.map((z, i) => (
          <Circle
            key={`zone-${i}`}
            center={{ latitude: z.latitude, longitude: z.longitude }}
            radius={Math.max(z.radiusKm, 0.1) * 1000}
            strokeColor="rgba(30,27,46,0.35)"
            strokeWidth={1}
            fillColor="rgba(30,27,46,0.06)"
          />
        ))}
        {hasPoint ? (
          <>
            <Circle
              center={{
                latitude: latitude as number,
                longitude: longitude as number,
              }}
              radius={Math.max(radiusKm, 0.1) * 1000}
              strokeColor={INK}
              strokeWidth={2}
              fillColor="rgba(255,106,76,0.25)"
            />
            <Marker
              draggable
              coordinate={{
                latitude: latitude as number,
                longitude: longitude as number,
              }}
              pinColor={CORAL}
              onDragEnd={(e) => {
                const { latitude: la, longitude: ln } =
                  e.nativeEvent.coordinate;
                onPick(la, ln);
              }}
            />
          </>
        ) : null}
      </MapView>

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
