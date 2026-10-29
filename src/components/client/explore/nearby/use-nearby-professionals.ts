import React from "react";
import { useQuery } from "@apollo/client";
import { DEFAULT_NEARBY_RADIUS_KM, NEARBY_DEFAULT_FILTERS } from "@/utils/data";
import { NEARBY_PROFESSIONALS } from "@/utils/querys";
import { buildNearbyVariables } from "./nearby.helpers";
import type {
  ExploreOrigin,
  NearbyFilterKey,
  NearbyFocusRequest,
  NearbyProfessional,
} from "./nearby.types";

const EMPTY_PROFESSIONALS: NearbyProfessional[] = [];

interface NearbyOptions {
  /** Mientras se resuelve el GPS no se consulta (evita pedir dos veces y que los pines salten). */
  isPaused?: boolean;
}

/** Profesionales cerca del punto: radio, filtros rápidos, pin elegido y centrado del mapa. */
export const useNearbyProfessionals = (origin: ExploreOrigin, options?: NearbyOptions) => {
  const [radiusKm, setRadiusKm] = React.useState<number>(DEFAULT_NEARBY_RADIUS_KM);
  const [activeFilters, setActiveFilters] = React.useState<Set<NearbyFilterKey>>(
    () => new Set<NearbyFilterKey>(NEARBY_DEFAULT_FILTERS),
  );
  const [selectedUuid, setSelectedUuid] = React.useState<string | null>(null);
  const [focusRequest, setFocusRequest] = React.useState<NearbyFocusRequest | null>(null);

  const { data, previousData, loading, error, refetch } = useQuery<{
    nearbyProfessionals: NearbyProfessional[];
  }>(NEARBY_PROFESSIONALS, {
    variables: buildNearbyVariables(origin, radiusKm, activeFilters),
    skip: options?.isPaused,
    fetchPolicy: "cache-and-network",
  });
  // Mientras llega la respuesta de un filtro nuevo se mantienen los pines anteriores.
  const professionals = (data ?? previousData)?.nearbyProfessionals ?? EMPTY_PROFESSIONALS;
  const selected =
    professionals.find((item) => item.professional.uuid === selectedUuid) ?? null;

  const toggleFilter = React.useCallback((key: NearbyFilterKey) => {
    setActiveFilters((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  /** Desde la lista: resalta la fila y centra su pin en el mapa. */
  const focusProfessional = React.useCallback((item: NearbyProfessional) => {
    setSelectedUuid(item.professional.uuid);
    setFocusRequest({
      longitude: item.approxLongitude,
      latitude: item.approxLatitude,
      requestedAt: Date.now(),
    });
  }, []);

  return {
    professionals,
    selected,
    radiusKm,
    activeFilters,
    focusRequest,
    isLoading: loading && professionals.length === 0,
    isRefreshing: loading && professionals.length > 0,
    error: professionals.length === 0 ? error : undefined,
    refetch,
    setRadiusKm,
    toggleFilter,
    selectProfessional: setSelectedUuid,
    focusProfessional,
  };
};
