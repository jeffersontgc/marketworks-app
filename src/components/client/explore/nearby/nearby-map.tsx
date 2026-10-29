import React from "react";
import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  Marker,
  type CameraRef,
} from "@maplibre/maplibre-react-native";
import { View } from "@/tw";
import { NEARBY_MAP_COLORS } from "@/utils/data";
import { useMapStyle } from "@/hook/useMapStyle";
import { buildCirclePolygon } from "@/utils/utils";
import { getRadiusBounds } from "./nearby.helpers";
import NearbyMapPin from "./nearby-map-pin";
import type { ExploreOrigin, NearbyFocusRequest, NearbyProfessional } from "./nearby.types";

const CAMERA_SIDE_PADDING = 28;
const CAMERA_DURATION_MS = 350;

interface NearbyMapProps {
  origin: ExploreOrigin;
  radiusKm: number;
  professionals: NearbyProfessional[];
  selectedUuid: string | null;
  onSelect: (uuid: string | null) => void;
  /** Espacio que tapan el buscador (arriba) y la hoja (abajo): el círculo se encuadra entre ambos. */
  topInset: number;
  bottomInset: number;
  /** Centrar en un pin (al tocar su fila en la lista). */
  focusRequest: NearbyFocusRequest | null;
}

/** Mapa a pantalla completa: su punto, el círculo del radio y los pines aproximados. */
const NearbyMap: React.FC<NearbyMapProps> = ({
  origin,
  radiusKm,
  professionals,
  selectedUuid,
  onSelect,
  topInset,
  bottomInset,
  focusRequest,
}) => {
  const mapStyle = useMapStyle();
  const cameraRef = React.useRef<CameraRef>(null);
  const radiusCircle = React.useMemo(
    () => buildCirclePolygon(origin.longitude, origin.latitude, radiusKm),
    [origin, radiusKm],
  );
  const bounds = React.useMemo(() => getRadiusBounds(origin, radiusKm), [origin, radiusKm]);
  const padding = React.useMemo(
    () => ({
      top: topInset + CAMERA_SIDE_PADDING,
      right: CAMERA_SIDE_PADDING,
      bottom: bottomInset + CAMERA_SIDE_PADDING,
      left: CAMERA_SIDE_PADDING,
    }),
    [topInset, bottomInset],
  );

  // El padding vigente se lee de un ref: si cambia (al medir el buscador) no
  // debe repetir un centrado ya hecho; solo un pedido nuevo centra.
  const paddingRef = React.useRef(padding);
  React.useEffect(() => {
    paddingRef.current = padding;
  }, [padding]);

  React.useEffect(() => {
    if (!focusRequest) return;
    cameraRef.current?.easeTo({
      center: [focusRequest.longitude, focusRequest.latitude],
      padding: paddingRef.current,
      duration: CAMERA_DURATION_MS,
    });
  }, [focusRequest]);

  // Mientras llega el estilo (una vez por sesión) solo el fondo, sin parpadeo.
  if (!mapStyle) return <View className="flex-1 bg-cloud" />;

  return (
    <Map
      style={{ flex: 1 }}
      mapStyle={mapStyle}
      touchRotate={false}
      touchPitch={false}
      compass={false}
      logo={false}
      // El crédito va visible en <MapAttribution />, no tras el botón "i".
      attribution={false}
      onPress={() => onSelect(null)}
    >
      <Camera ref={cameraRef} bounds={bounds} padding={padding} duration={CAMERA_DURATION_MS} easing="ease" />
      <GeoJSONSource id="nearby-radius" data={radiusCircle}>
        <Layer type="fill" id="nearby-radius-fill" style={{ fillColor: NEARBY_MAP_COLORS.radiusFill }} />
        <Layer
          type="line"
          id="nearby-radius-line"
          style={{ lineColor: NEARBY_MAP_COLORS.radiusLine, lineWidth: 2, lineDasharray: [3, 2] }}
        />
      </GeoJSONSource>
      <Marker id="nearby-origin" lngLat={[origin.longitude, origin.latitude]}>
        <View
          accessible
          accessibilityLabel={origin.label}
          className="h-10 w-10 items-center justify-center rounded-full bg-locate/15"
        >
          <View className="h-5 w-5 rounded-full border-[3px] border-white bg-locate" />
        </View>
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
          <NearbyMapPin item={item} isSelected={item.professional.uuid === selectedUuid} />
        </Marker>
      ))}
    </Map>
  );
};

export default NearbyMap;
