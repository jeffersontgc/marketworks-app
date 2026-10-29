import React from "react";
import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  Marker,
} from "@maplibre/maplibre-react-native";
import { View } from "@/tw";
import MapAttribution from "@/components/ui/map-attribution";
import { MAP_RASTER_STYLE, NEARBY_MAP_COLORS } from "@/utils/data";
import { buildCirclePolygon } from "@/utils/utils";
import { getRadiusBounds } from "./nearby.helpers";
import NearbyMapPin from "./nearby-map-pin";
import type { ExploreOrigin, NearbyProfessional } from "./nearby.types";

const CAMERA_PADDING = { top: 28, right: 28, bottom: 28, left: 28 };
const CAMERA_DURATION_MS = 350;

interface NearbyMapProps {
  origin: ExploreOrigin;
  radiusKm: number;
  professionals: NearbyProfessional[];
  selectedUuid: string | null;
  onSelect: (uuid: string | null) => void;
  /**
   * En Explorar el mapa va dentro de un scroll: sin gestos de arrastre/zoom
   * (si no, pelea con el scroll de la página). Los pines siguen respondiendo.
   */
  isInteractive: boolean;
}

/** Mapa "cerca de usted": punto del cliente, círculo del radio y pines aproximados. */
const NearbyMap: React.FC<NearbyMapProps> = ({
  origin,
  radiusKm,
  professionals,
  selectedUuid,
  onSelect,
  isInteractive,
}) => {
  const radiusCircle = React.useMemo(
    () => buildCirclePolygon(origin.longitude, origin.latitude, radiusKm),
    [origin, radiusKm],
  );
  const bounds = React.useMemo(
    () => getRadiusBounds(origin, radiusKm),
    [origin, radiusKm],
  );

  return (
    <View className="flex-1">
      <Map
        style={{ flex: 1 }}
        mapStyle={MAP_RASTER_STYLE}
        dragPan={isInteractive}
        touchZoom={isInteractive}
        doubleTapZoom={isInteractive}
        doubleTapHoldZoom={isInteractive}
        touchRotate={false}
        touchPitch={false}
        compass={false}
        logo={false}
        // El crédito de OSM va visible en <MapAttribution />, no tras el botón "i".
        attribution={false}
        onPress={() => onSelect(null)}
      >
        <Camera
          bounds={bounds}
          padding={CAMERA_PADDING}
          duration={CAMERA_DURATION_MS}
          easing="ease"
        />
        <GeoJSONSource id="nearby-radius" data={radiusCircle}>
          <Layer
            type="fill"
            id="nearby-radius-fill"
            paint={{ "fill-color": NEARBY_MAP_COLORS.radiusFill }}
          />
          <Layer
            type="line"
            id="nearby-radius-line"
            paint={{
              "line-color": NEARBY_MAP_COLORS.radiusLine,
              "line-width": 1.5,
              "line-dasharray": [2, 2],
            }}
          />
        </GeoJSONSource>
        <Marker id="nearby-origin" lngLat={[origin.longitude, origin.latitude]}>
          <View
            accessible
            accessibilityLabel={origin.label}
            className="h-5 w-5 rounded-full border-[3px] border-white bg-ink"
          />
        </Marker>
        {professionals.map((item) => (
          <Marker
            key={item.professional.uuid}
            id={`nearby-${item.professional.uuid}`}
            lngLat={[item.approxLongitude, item.approxLatitude]}
            anchor="bottom"
            selected={item.professional.uuid === selectedUuid}
            onPress={() => onSelect(item.professional.uuid)}
          >
            <NearbyMapPin
              item={item}
              isSelected={item.professional.uuid === selectedUuid}
            />
          </Marker>
        ))}
      </Map>
      <MapAttribution />
    </View>
  );
};

export default NearbyMap;
