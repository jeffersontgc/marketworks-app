/** Tipos del mapa "cerca de usted" (espejo de `NEARBY_PROFESSIONALS` / `TRENDING_WORKS`). */

export type NearbyFilterKey = "availableToday" | "verifiedOnly" | "handlesEmergencies" | "topRated";

/** De dónde sale el punto: GPS, una dirección guardada o el centro de su ciudad. */
export type ExploreOriginSource = "gps" | "address" | "city";

export interface ExploreOrigin {
  latitude: number;
  longitude: number;
  label: string;
  source: ExploreOriginSource;
}

export interface NearbyProfessional {
  distanceKm: number;
  approxLatitude: number;
  approxLongitude: number;
  fromPrice?: number | null;
  isAvailableToday: boolean;
  professional: {
    uuid: string;
    firstname: string;
    lastname: string;
    pictureProfile?: string | null;
    isVerified?: boolean | null;
    handlesEmergencies?: boolean | null;
    rating?: number | null;
    reviewsCount?: number | null;
    workType?: { name: string; iconUrl?: string | null } | null;
  };
}

/** Pedido de centrar el mapa en un pin (cada toque es un pedido nuevo). */
export interface NearbyFocusRequest {
  longitude: number;
  latitude: number;
  requestedAt: number;
}

export type NearbyViewMode = "map" | "list";

export interface TrendingWork {
  growthPercent: number;
  work: { uuid: string; name: string };
}

export interface SavedAddress {
  uuid: string;
  label?: string | null;
  reference?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  isDefault?: boolean | null;
}
