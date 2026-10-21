import React from "react";
import { useQuery, NetworkStatus } from "@apollo/client";
import { EXPLORE_SERVICES } from "@/utils/querys";
import { groupByProfessional } from "./group";
import type { ServiceResult } from "./types";
import type { buildServiceQueryVariables } from "./explore-filters.helpers";

type ServiceQueryVariables = ReturnType<typeof buildServiceQueryVariables>;

interface ExploreServicesData {
  services: {
    total: number;
    professionalsTotal?: number | null;
    nextPage: number | null;
    data: ServiceResult[];
  };
}

/**
 * Consulta paginada de servicios (scroll infinito) agrupada por profesional.
 * Mientras llegan los resultados de un filtro nuevo se siguen mostrando los
 * anteriores (`previousData`), así la lista no se vacía en cada tecla.
 */
export const useExploreResults = (variables: ServiceQueryVariables) => {
  const { data, previousData, loading, error, refetch, fetchMore, networkStatus } =
    useQuery<ExploreServicesData>(EXPLORE_SERVICES, {
      variables: { ...variables, page: 1 },
      fetchPolicy: "cache-and-network",
      notifyOnNetworkStatusChange: true,
    });

  const visibleData = data ?? previousData;
  // La paginación solo sigue la consulta ACTUAL: con datos previos en pantalla,
  // pedir "la página siguiente" mezclaría resultados de otros filtros.
  const nextPage = data?.services?.nextPage ?? null;
  const isLoadingMore = networkStatus === NetworkStatus.fetchMore;
  const isRefreshing = loading && !isLoadingMore;

  // Trae la siguiente página y la acumula; agrupar por profesional deduplica entre páginas.
  const loadMore = React.useCallback(() => {
    if (nextPage == null || loading) return;
    void fetchMore({
      variables: { page: nextPage },
      updateQuery: (previous, { fetchMoreResult }) => {
        if (!fetchMoreResult) return previous;
        return {
          services: {
            ...fetchMoreResult.services,
            data: [...(previous.services?.data ?? []), ...(fetchMoreResult.services?.data ?? [])],
          },
        };
      },
    });
  }, [nextPage, loading, fetchMore]);

  const results = React.useMemo(() => visibleData?.services?.data ?? [], [visibleData]);
  const professionals = React.useMemo(() => groupByProfessional(results), [results]);

  return {
    professionals,
    // Total real de profesionales que cumplen los filtros (todas las páginas).
    total: visibleData?.services?.professionalsTotal ?? professionals.length,
    hasResults: results.length > 0,
    isRefreshing,
    error,
    refetch,
    loadMore,
    hasMore: nextPage != null,
    isLoadingMore,
  };
};
