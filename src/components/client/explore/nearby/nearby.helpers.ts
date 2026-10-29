import type { LngLatBounds } from "@maplibre/maplibre-react-native";
import {
  DEFAULT_MAP_CENTER,
  NEARBY_TOP_RATED_MIN,
  NICARAGUA_CITY_CENTERS,
} from "@/utils/data";
import { getLongitudeDegreesPerKm } from "@/utils/utils";
import type { ExploreOrigin, NearbyFilterKey, SavedAddress } from "./nearby.types";

const KM_PER_DEGREE_LATITUDE = 111.32;
const METERS_PER_KM = 1000;

/** Encuadre del mapa: el círculo completo del radio. */
export const getRadiusBounds = (origin: ExploreOrigin, radiusKm: number): LngLatBounds => {
  const latitudeDelta = radiusKm / KM_PER_DEGREE_LATITUDE;
  const longitudeDelta = radiusKm * getLongitudeDegreesPerKm(origin.latitude);
  return [
    origin.longitude - longitudeDelta,
    origin.latitude - latitudeDelta,
    origin.longitude + longitudeDelta,
    origin.latitude + latitudeDelta,
  ];
};

/** Índice estable a partir del uuid: mismo color de avatar/portada en cada render. */
export const getStableIndex = (uuid: string, length: number): number =>
  [...uuid].reduce((sum, character) => sum + character.charCodeAt(0), 0) % length;

/** "800 m" o "1.2 km". */
export const formatDistance = (distanceKm: number): string =>
  distanceKm < 1 ? `${Math.round(distanceKm * METERS_PER_KM)} m` : `${distanceKm.toFixed(1)} km`;


/** Sin GPS: la dirección predeterminada, si no la primera, si no el centro de su ciudad. */
export const resolveFallbackOrigin = (
  addresses: SavedAddress[],
  cityName?: string | null,
): ExploreOrigin => {
  const locatedAddresses = addresses.filter(
    (address) => address.latitude != null && address.longitude != null,
  );
  const address = locatedAddresses.find((item) => item.isDefault) ?? locatedAddresses[0];
  if (address) return toAddressOrigin(address);
  const cityCenter = cityName ? NICARAGUA_CITY_CENTERS[cityName] : undefined;
  if (cityName && cityCenter) return { ...cityCenter, label: `Centro de ${cityName}`, source: "city" };
  return {
    latitude: DEFAULT_MAP_CENTER.latitude,
    longitude: DEFAULT_MAP_CENTER.longitude,
    label: `Centro de ${DEFAULT_MAP_CENTER.label}`,
    source: "city",
  };
};

export const toAddressOrigin = (address: SavedAddress): ExploreOrigin => ({
  latitude: Number(address.latitude),
  longitude: Number(address.longitude),
  label: address.label || address.reference || "Dirección guardada",
  source: "address",
});

/** Variables de `NEARBY_PROFESSIONALS` a partir del punto, el radio y los filtros. */
export const buildNearbyVariables = (
  origin: ExploreOrigin,
  radiusKm: number,
  activeFilters: ReadonlySet<NearbyFilterKey>,
) => ({
  latitude: origin.latitude,
  longitude: origin.longitude,
  radiusKm,
  availableToday: activeFilters.has("availableToday") || undefined,
  verifiedOnly: activeFilters.has("verifiedOnly") || undefined,
  handlesEmergencies: activeFilters.has("handlesEmergencies") || undefined,
  minRating: activeFilters.has("topRated") ? NEARBY_TOP_RATED_MIN : undefined,
});

