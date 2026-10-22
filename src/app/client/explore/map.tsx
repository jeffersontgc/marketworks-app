import React from "react";
import { useLocalSearchParams } from "expo-router";
import NearbyMapScreen from "@/components/client/explore/nearby/nearby-map-screen";
import { parseFilters, parseOriginParams } from "@/components/client/explore/nearby/nearby.helpers";

/** Mapa completo "cerca de usted". Recibe de Explorar el punto, el radio y los filtros. */
export default function NearbyMapRoute() {
  const params = useLocalSearchParams<{
    lat?: string;
    lng?: string;
    label?: string;
    source?: string;
    radius?: string;
    filters?: string;
  }>();
  const radiusKm = Number(params.radius);
  return (
    <NearbyMapScreen
      initialOrigin={parseOriginParams(params)}
      initialRadiusKm={Number.isFinite(radiusKm) && radiusKm > 0 ? radiusKm : undefined}
      initialFilters={parseFilters(params.filters)}
    />
  );
}
