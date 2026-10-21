import type { FilterChip, SelectOption, WorkAttr } from "./types";

/** Estado completo de los filtros de la búsqueda avanzada. */
export interface ExploreFilterState {
  search: string;
  workUuid: string;
  facets: Record<string, string[]>;
  booleanValues: Record<string, boolean>;
  numericValues: Record<string, string>;
  verifiedOnly: boolean;
  bilingual: boolean;
  handlesEmergencies: boolean;
  languages: string[];
  cityUuid: string;
  municipalityUuid: string;
  minRating: number;
  priceTypes: string[];
  minPrice: string;
  maxPrice: string;
}

export const EMPTY_FILTERS: ExploreFilterState = {
  search: "",
  workUuid: "",
  facets: {},
  booleanValues: {},
  numericValues: {},
  verifiedOnly: false,
  bilingual: false,
  handlesEmergencies: false,
  languages: [],
  cityUuid: "",
  municipalityUuid: "",
  minRating: 0,
  priceTypes: [],
  minPrice: "",
  maxPrice: "",
};

export const SEARCH_PAGE_SIZE = 30;

/** Agrega el valor si no está; lo quita si ya estaba. */
export const toggleListValue = (list: string[], value: string): string[] =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

const toNullableNumber = (text: string): number | null =>
  text !== "" && !Number.isNaN(Number(text)) ? Number(text) : null;

/** Textos ya debounceados que entran a la consulta. */
export interface DebouncedTexts {
  search: string;
  minPrice: string;
  maxPrice: string;
}

/** Variables de `EXPLORE_SERVICES` a partir de los filtros (vacíos → null). */
export const buildServiceQueryVariables = (
  filters: ExploreFilterState,
  debounced: DebouncedTexts,
) => {
  const attributeFilters = Object.entries(filters.facets)
    .filter(([, values]) => values.length > 0)
    .map(([key, values]) => ({ key, values }));
  const numericFilters = Object.entries(filters.numericValues)
    .map(([key, text]) => ({ key, min: toNullableNumber(text) }))
    .filter((filter) => filter.min != null);
  const booleanFilters = Object.entries(filters.booleanValues)
    .filter(([, isChecked]) => isChecked)
    .map(([key]) => ({ key, value: true }));

  return {
    search: debounced.search.trim() || null,
    workUuid: filters.workUuid || null,
    attributeFilters: attributeFilters.length ? attributeFilters : null,
    numericFilters: numericFilters.length ? numericFilters : null,
    booleanFilters: booleanFilters.length ? booleanFilters : null,
    verifiedOnly: filters.verifiedOnly || null,
    bilingual: filters.bilingual || null,
    handlesEmergencies: filters.handlesEmergencies || null,
    languages: filters.languages.length ? filters.languages : null,
    cityUuid: filters.cityUuid || null,
    municipalityUuid: filters.municipalityUuid || null,
    minRating: filters.minRating || null,
    priceTypes: filters.priceTypes.length ? filters.priceTypes : null,
    minPrice: toNullableNumber(debounced.minPrice),
    maxPrice: toNullableNumber(debounced.maxPrice),
    onlyActive: true,
    take: SEARCH_PAGE_SIZE,
  };
};

const findOptionLabel = (options: SelectOption[], value: string, fallback: string) =>
  options.find((option) => option.value === value)?.label ?? fallback;

/** Catálogos y atributos necesarios para etiquetar los chips. */
export interface ChipContext {
  cityOptions: SelectOption[];
  municipalityOptions: SelectOption[];
  selectAttrs: WorkAttr[];
  booleanAttrs: WorkAttr[];
  numberAttrs: WorkAttr[];
}

/**
 * Chips de los filtros aplicados. `update` recibe un parche parcial del
 * estado: cada chip sabe qué campo limpiar al quitarse.
 */
export const buildFilterChips = (
  filters: ExploreFilterState,
  context: ChipContext,
  update: (patch: Partial<ExploreFilterState>) => void,
): FilterChip[] => {
  const chips: FilterChip[] = [];

  if (filters.verifiedOnly)
    chips.push({ id: "verified", label: "Verificados", onRemove: () => update({ verifiedOnly: false }) });
  if (filters.minRating)
    chips.push({ id: "rating", label: `${filters.minRating}+ ★`, onRemove: () => update({ minRating: 0 }) });
  if (filters.bilingual)
    chips.push({ id: "bilingual", label: "Bilingüe", onRemove: () => update({ bilingual: false }) });
  if (filters.handlesEmergencies)
    chips.push({
      id: "emergencies",
      label: "Emergencias",
      onRemove: () => update({ handlesEmergencies: false }),
    });
  filters.languages.forEach((language) =>
    chips.push({
      id: `language-${language}`,
      label: language,
      onRemove: () => update({ languages: filters.languages.filter((item) => item !== language) }),
    }),
  );
  if (filters.cityUuid)
    chips.push({
      id: "city",
      label: findOptionLabel(context.cityOptions, filters.cityUuid, "Departamento"),
      onRemove: () => update({ cityUuid: "", municipalityUuid: "" }),
    });
  if (filters.municipalityUuid)
    chips.push({
      id: "municipality",
      label: findOptionLabel(context.municipalityOptions, filters.municipalityUuid, "Municipio"),
      onRemove: () => update({ municipalityUuid: "" }),
    });
  filters.priceTypes.forEach((priceType) =>
    chips.push({
      id: `price-type-${priceType}`,
      label: priceType,
      onRemove: () => update({ priceTypes: filters.priceTypes.filter((item) => item !== priceType) }),
    }),
  );
  if (filters.minPrice || filters.maxPrice)
    chips.push({
      id: "price",
      label: `C$${filters.minPrice || "0"}–${filters.maxPrice || "∞"}`,
      onRemove: () => update({ minPrice: "", maxPrice: "" }),
    });

  Object.entries(filters.facets).forEach(([key, values]) => {
    const attribute = context.selectAttrs.find((attr) => attr.key === key);
    values.forEach((value) =>
      chips.push({
        id: `option-${key}-${value}`,
        label: findOptionLabel(attribute?.options ?? [], value, value),
        onRemove: () =>
          update({ facets: { ...filters.facets, [key]: toggleListValue(values, value) } }),
      }),
    );
  });
  context.booleanAttrs.forEach((attribute) => {
    if (filters.booleanValues[attribute.key])
      chips.push({
        id: `boolean-${attribute.key}`,
        label: attribute.label,
        onRemove: () =>
          update({ booleanValues: { ...filters.booleanValues, [attribute.key]: false } }),
      });
  });
  context.numberAttrs.forEach((attribute) => {
    const value = filters.numericValues[attribute.key];
    if (value)
      chips.push({
        id: `number-${attribute.key}`,
        label: `${attribute.label}: ${value}+`,
        onRemove: () =>
          update({ numericValues: { ...filters.numericValues, [attribute.key]: "" } }),
      });
  });

  return chips;
};
