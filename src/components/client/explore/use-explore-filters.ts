import React from "react";
import useDebounce from "@/hook/useDebounce";
import { useFilterCatalogs } from "./use-filter-catalogs";
import { useExploreResults } from "./use-explore-results";
import {
  EMPTY_FILTERS,
  buildFilterChips,
  buildServiceQueryVariables,
  toggleListValue,
  type ExploreFilterState,
} from "./explore-filters.helpers";

const TEXT_DEBOUNCE_MS = 300;

interface InitialFilters {
  search?: string;
  workUuid?: string;
}

/**
 * Estado de la búsqueda avanzada: filtros (un solo objeto de estado), catálogos,
 * resultados paginados y chips aplicados. Las vistas solo consumen este hook.
 * Acepta valores iniciales (p. ej. desde los params de navegación).
 */
export const useExploreFilters = (initial?: InitialFilters) => {
  const [filters, setFilters] = React.useState<ExploreFilterState>(() => ({
    ...EMPTY_FILTERS,
    search: initial?.search ?? "",
    workUuid: initial?.workUuid ?? "",
  }));

  const updateFilters = React.useCallback(
    (patch: Partial<ExploreFilterState>) =>
      setFilters((previous) => ({ ...previous, ...patch })),
    [],
  );

  // Los textos se debouncean para no consultar en cada tecla; el resto aplica al instante.
  const debouncedSearch = useDebounce(filters.search, TEXT_DEBOUNCE_MS);
  const debouncedMinPrice = useDebounce(filters.minPrice, TEXT_DEBOUNCE_MS);
  const debouncedMaxPrice = useDebounce(filters.maxPrice, TEXT_DEBOUNCE_MS);

  const catalogs = useFilterCatalogs(filters.workUuid, filters.cityUuid);

  const queryVariables = React.useMemo(
    () =>
      buildServiceQueryVariables(filters, {
        search: debouncedSearch,
        minPrice: debouncedMinPrice,
        maxPrice: debouncedMaxPrice,
      }),
    [filters, debouncedSearch, debouncedMinPrice, debouncedMaxPrice],
  );
  const results = useExploreResults(queryVariables);

  const chips = buildFilterChips(filters, catalogs, updateFilters);

  const toggleFacet = (key: string, value: string) =>
    setFilters((previous) => ({
      ...previous,
      facets: { ...previous.facets, [key]: toggleListValue(previous.facets[key] ?? [], value) },
    }));
  const setNumericValue = (key: string, value: string) =>
    setFilters((previous) => ({
      ...previous,
      numericValues: { ...previous.numericValues, [key]: value },
    }));
  const setBooleanValue = (key: string, value: boolean) =>
    setFilters((previous) => ({
      ...previous,
      booleanValues: { ...previous.booleanValues, [key]: value },
    }));
  const togglePriceType = (priceType: string) =>
    setFilters((previous) => ({
      ...previous,
      priceTypes: toggleListValue(previous.priceTypes, priceType),
    }));
  // Cambiar de oficio invalida sus atributos; cambiar de departamento, el municipio.
  const onWorkChange = (workUuid: string) =>
    updateFilters({ workUuid, facets: {}, booleanValues: {}, numericValues: {} });
  const onCityChange = (cityUuid: string) => updateFilters({ cityUuid, municipalityUuid: "" });
  const clearAll = () => setFilters(EMPTY_FILTERS);

  return {
    ...filters,
    setSearch: (search: string) => updateFilters({ search }),
    setVerifiedOnly: (verifiedOnly: boolean) => updateFilters({ verifiedOnly }),
    setBilingual: (bilingual: boolean) => updateFilters({ bilingual }),
    setHandlesEmergencies: (handlesEmergencies: boolean) => updateFilters({ handlesEmergencies }),
    setLanguages: (languages: string[]) => updateFilters({ languages }),
    setMunicipalityUuid: (municipalityUuid: string) => updateFilters({ municipalityUuid }),
    setMinRating: (minRating: number) => updateFilters({ minRating }),
    setMinPrice: (minPrice: string) => updateFilters({ minPrice }),
    setMaxPrice: (maxPrice: string) => updateFilters({ maxPrice }),
    onWorkChange,
    onCityChange,
    togglePriceType,
    toggleFacet,
    setNumericValue,
    setBooleanValue,
    ...catalogs,
    ...results,
    chips,
    clearAll,
  };
};

export type ExploreFiltersApi = ReturnType<typeof useExploreFilters>;
