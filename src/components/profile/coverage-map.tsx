import React from "react";
import { Minus, Plus } from "lucide-react-native";
import {
  MapView,
  Camera,
  PointAnnotation,
  ShapeSource,
  FillLayer,
  LineLayer,
} from "@maplibre/maplibre-react-native";
import { View, Text, Pressable } from "@/tw";

// Centro por defecto: Managua, Nicaragua.
const DEFAULT_CENTER = { latitude: 12.1149, longitude: -86.2362 };
const INK = "#1e1b2e";
const CORAL = "#ff6a4c";
const MIN_RADIUS = 1;
const MAX_RADIUS = 100;

// Estilo raster con tiles de OpenStreetMap (libre, sin API key / sin tarjeta).
const OSM_STYLE = JSON.stringify({
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap",
    },
  },
  layers: [{ id: "osm", type: "raster", source: "osm" }],
});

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

/** GeoJSON Polygon que aproxima un círculo geográfico (radio en km). */
const circlePolygon = (lng: number, lat: number, radiusKm: number, steps = 64) => {
  const dLat = radiusKm / 110.574;
  const dLng = radiusKm / (111.32 * Math.cos((lat * Math.PI) / 180));
  const coords: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * 2 * Math.PI;
    coords.push([lng + dLng * Math.cos(t), lat + dLat * Math.sin(t)]);
  }
  return {
    type: "Feature" as const,
    geometry: { type: "Polygon" as const, coordinates: [coords] },
    properties: {},
  };
};

// Zoom aproximado según el radio a mostrar.
const zoomForRadius = (km: number) =>
  Math.max(4, Math.min(15, Math.round(13 - Math.log2(Math.max(km, 1)))));

/**
 * Selector de zona de cobertura con MapLibre (tiles OSM, sin Google Maps). El
 * profesional toca el mapa para fijar el centro (marker), y ajusta el radio
 * (círculo) con los controles flotantes.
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

  const clampRadius = (km: number) =>
    Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, km));

  return (
    <View className="relative h-full w-full">
      <MapView
        style={{ flex: 1 }}
        mapStyle={OSM_STYLE}
        logoEnabled={false}
        attributionEnabled={false}
        onPress={(feature: any) => {
          const c = feature?.geometry?.coordinates;
          if (Array.isArray(c)) onPick(c[1], c[0]);
        }}
      >
        <Camera
          defaultSettings={{
            centerCoordinate: [center.longitude, center.latitude],
            zoomLevel: zoomForRadius(radiusKm),
          }}
        />

        {/* Zonas ya guardadas (referencia, gris) */}
        {existingZones.map((z, i) => (
          <ShapeSource
            key={`zone-${i}`}
            id={`zone-${i}`}
            shape={circlePolygon(z.longitude, z.latitude, Math.max(z.radiusKm, 0.1))}
          >
            <FillLayer
              id={`zone-fill-${i}`}
              style={{ fillColor: "rgba(30,27,46,0.06)" }}
            />
            <LineLayer
              id={`zone-line-${i}`}
              style={{ lineColor: "rgba(30,27,46,0.35)", lineWidth: 1 }}
            />
          </ShapeSource>
        ))}

        {/* Zona activa + marker */}
        {hasPoint ? (
          <>
            <ShapeSource
              id="active-zone"
              shape={circlePolygon(
                longitude as number,
                latitude as number,
                Math.max(radiusKm, 0.1),
              )}
            >
              <FillLayer
                id="active-fill"
                style={{ fillColor: "rgba(255,106,76,0.25)" }}
              />
              <LineLayer
                id="active-line"
                style={{ lineColor: INK, lineWidth: 2 }}
              />
            </ShapeSource>

            <PointAnnotation
              id="center"
              draggable
              coordinate={[longitude as number, latitude as number]}
              onDragEnd={(e: any) => {
                const c = e?.geometry?.coordinates;
                if (Array.isArray(c)) onPick(c[1], c[0]);
              }}
            >
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: CORAL,
                  borderWidth: 3,
                  borderColor: "#ffffff",
                }}
              />
            </PointAnnotation>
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
