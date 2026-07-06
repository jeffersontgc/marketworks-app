import React from "react";
import { useQuery } from "@apollo/client";
import {
  WORKS,
  WORK_ATTRIBUTES,
  EXPLORE_SERVICES,
  CITIES,
  MUNICIPALITIES,
} from "@/utils/querys";
import useDebounce from "@/hook/useDebounce";
import type {
  FilterChip,
  ProGroup,
  SelectOption,
  ServiceResult,
  WorkAttr,
} from "./types";

/**
 * Concentra TODA la lógica de "Explorar profesionales":
 * estado de filtros, catálogos, debounce, consulta, agrupado por profesional
 * y los chips de filtros aplicados. Las vistas sólo consumen este hook.
 */
export const useExploreFilters = () => {
  const [search, setSearch] = React.useState("");
  const [workUuid, setWorkUuid] = React.useState("");

  // Filtros del oficio (atributos)
  const [facets, setFacets] = React.useState<Record<string, string[]>>({});
  const [boolVals, setBoolVals] = React.useState<Record<string, boolean>>({});
  const [numVals, setNumVals] = React.useState<Record<string, string>>({});

  // Filtros del profesional / servicio
  const [verifiedOnly, setVerifiedOnly] = React.useState(false);
  const [bilingual, setBilingual] = React.useState(false);
  const [handlesEmergencies, setHandlesEmergencies] = React.useState(false);
  const [languages, setLanguages] = React.useState<string[]>([]);
  const [cityUuid, setCityUuid] = React.useState("");
  const [municipalityUuid, setMunicipalityUuid] = React.useState("");
  const [minRating, setMinRating] = React.useState(0);
  const [priceTypes, setPriceTypes] = React.useState<string[]>([]);
  const [minPrice, setMinPrice] = React.useState("");
  const [maxPrice, setMaxPrice] = React.useState("");

  // Inputs de texto: se debouncean para no consultar en cada tecla.
  const debouncedSearch = useDebounce(search, 300);
  const debouncedMinPrice = useDebounce(minPrice, 300);
  const debouncedMaxPrice = useDebounce(maxPrice, 300);

  // ── Catálogos ──────────────────────────────────────────────────────────────
  const { data: worksData } = useQuery(WORKS, { fetchPolicy: "cache-first" });
  const workOptions: SelectOption[] = (worksData?.works?.data ?? []).map(
    (w: { uuid: string; name: string }) => ({ value: w.uuid, label: w.name }),
  );

  const { data: citiesData } = useQuery(CITIES, { fetchPolicy: "cache-first" });
  const cityList: { uuid: string; name: string }[] = citiesData?.cities ?? [];
  const cityOptions: SelectOption[] = cityList.map((c) => ({
    value: c.uuid,
    label: c.name,
  }));

  const { data: munisData } = useQuery(MUNICIPALITIES, {
    variables: { cityUuid },
    skip: !cityUuid,
    fetchPolicy: "cache-first",
  });
  const muniList: { uuid: string; name: string }[] =
    munisData?.municipalities ?? [];
  const muniOptions: SelectOption[] = muniList.map((m) => ({
    value: m.uuid,
    label: m.name,
  }));

  const { data: attrData } = useQuery(WORK_ATTRIBUTES, {
    variables: { uuid: workUuid },
    skip: !workUuid,
    fetchPolicy: "cache-first",
  });
  const attrs: WorkAttr[] = React.useMemo(
    () =>
      [...((attrData?.work?.attributes as WorkAttr[]) ?? [])]
        .filter((a) => a.isFilterable)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [attrData],
  );
  const selectAttrs = attrs.filter(
    (a) =>
      (a.type === "SINGLE_SELECT" || a.type === "MULTI_SELECT") &&
      (a.options?.length ?? 0) > 0,
  );
  const numberAttrs = attrs.filter((a) => a.type === "NUMBER");
  const boolAttrs = attrs.filter((a) => a.type === "BOOLEAN");

  // ── Payload de filtros ───────────────────────────────────────────────────
  // Los toggles/selects se aplican al instante; los inputs de texto entran ya
  // debounceados (debouncedSearch / debouncedMinPrice / debouncedMaxPrice).
  const queryVars = React.useMemo(() => {
    const optionFilters = Object.entries(facets)
      .filter(([, v]) => v.length > 0)
      .map(([key, values]) => ({ key, values }));
    const numericFilters = Object.entries(numVals)
      .filter(([, v]) => v !== "" && !Number.isNaN(Number(v)))
      .map(([key, v]) => ({ key, min: Number(v) }));
    const booleanFilters = Object.entries(boolVals)
      .filter(([, v]) => v)
      .map(([key]) => ({ key, value: true }));

    return {
      search: debouncedSearch.trim() || null,
      workUuid: workUuid || null,
      attributeFilters: optionFilters.length ? optionFilters : null,
      numericFilters: numericFilters.length ? numericFilters : null,
      booleanFilters: booleanFilters.length ? booleanFilters : null,
      verifiedOnly: verifiedOnly || null,
      bilingual: bilingual || null,
      handlesEmergencies: handlesEmergencies || null,
      languages: languages.length ? languages : null,
      cityUuid: cityUuid || null,
      municipalityUuid: municipalityUuid || null,
      minRating: minRating || null,
      priceTypes: priceTypes.length ? priceTypes : null,
      minPrice: debouncedMinPrice ? Number(debouncedMinPrice) : null,
      maxPrice: debouncedMaxPrice ? Number(debouncedMaxPrice) : null,
      onlyActive: true,
      take: 60,
    };
  }, [
    debouncedSearch,
    workUuid,
    facets,
    numVals,
    boolVals,
    verifiedOnly,
    bilingual,
    handlesEmergencies,
    languages,
    cityUuid,
    municipalityUuid,
    minRating,
    priceTypes,
    debouncedMinPrice,
    debouncedMaxPrice,
  ]);

  const { data, loading } = useQuery(EXPLORE_SERVICES, {
    variables: queryVars,
    fetchPolicy: "cache-and-network",
  });

  // ¿El texto escrito aún no se aplicó (esperando el debounce)?
  const isPending =
    search.trim() !== debouncedSearch.trim() ||
    minPrice !== debouncedMinPrice ||
    maxPrice !== debouncedMaxPrice;

  const results: ServiceResult[] = data?.services?.data ?? [];

  // Agrupa los servicios por PROFESIONAL → una card por persona.
  const professionals: ProGroup[] = React.useMemo(() => {
    const map = new Map<string, ProGroup>();
    for (const s of results) {
      const p = s.professional;
      let g = map.get(p.uuid);
      if (!g) {
        g = {
          uuid: p.uuid,
          firstname: p.firstname,
          lastname: p.lastname,
          pictureProfile: p.pictureProfile ?? null,
          isVerified: !!p.isVerified,
          rating: p.rating ?? null,
          reviewsCount: p.reviewsCount ?? null,
          cityName: p.city?.name ?? null,
          profession: p.workType?.name ?? null,
          servicesCount: 0,
          minPrice: null,
        };
        map.set(p.uuid, g);
      }
      g.servicesCount += 1;
      if (s.basePrice != null) {
        g.minPrice =
          g.minPrice == null ? s.basePrice : Math.min(g.minPrice, s.basePrice);
      }
    }
    return Array.from(map.values());
  }, [results]);

  // ── Mutadores de alto nivel ────────────────────────────────────────────────
  const toggleFacet = (key: string, value: string) =>
    setFacets((prev) => {
      const cur = prev[key] ?? [];
      return {
        ...prev,
        [key]: cur.includes(value)
          ? cur.filter((v) => v !== value)
          : [...cur, value],
      };
    });

  const setNum = (key: string, value: string) =>
    setNumVals((p) => ({ ...p, [key]: value }));

  const setBool = (key: string, value: boolean) =>
    setBoolVals((p) => ({ ...p, [key]: value }));

  const togglePriceType = (v: string) =>
    setPriceTypes((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v],
    );

  const onWorkChange = (uuid: string) => {
    setWorkUuid(uuid);
    setFacets({});
    setBoolVals({});
    setNumVals({});
  };

  const onCityChange = (uuid: string) => {
    setCityUuid(uuid);
    setMunicipalityUuid(""); // el municipio depende de la ciudad
  };

  const clearAll = () => {
    setSearch("");
    setWorkUuid("");
    setFacets({});
    setBoolVals({});
    setNumVals({});
    setVerifiedOnly(false);
    setBilingual(false);
    setHandlesEmergencies(false);
    setLanguages([]);
    setCityUuid("");
    setMunicipalityUuid("");
    setMinRating(0);
    setPriceTypes([]);
    setMinPrice("");
    setMaxPrice("");
  };

  // ── Chips de filtros aplicados ─────────────────────────────────────────────
  const chips: FilterChip[] = [];
  if (verifiedOnly)
    chips.push({
      id: "verified",
      label: "Verificados",
      onRemove: () => setVerifiedOnly(false),
    });
  if (minRating)
    chips.push({
      id: "rating",
      label: `${minRating}+ ★`,
      onRemove: () => setMinRating(0),
    });
  if (bilingual)
    chips.push({
      id: "bilingual",
      label: "Bilingüe",
      onRemove: () => setBilingual(false),
    });
  if (handlesEmergencies)
    chips.push({
      id: "emerg",
      label: "Emergencias",
      onRemove: () => setHandlesEmergencies(false),
    });
  languages.forEach((l) =>
    chips.push({
      id: `lang-${l}`,
      label: l,
      onRemove: () => setLanguages((p) => p.filter((x) => x !== l)),
    }),
  );
  if (cityUuid) {
    const name = cityList.find((c) => c.uuid === cityUuid)?.name ?? "Ciudad";
    chips.push({
      id: "city",
      label: name,
      onRemove: () => {
        setCityUuid("");
        setMunicipalityUuid("");
      },
    });
  }
  if (municipalityUuid) {
    const name =
      muniList.find((m) => m.uuid === municipalityUuid)?.name ?? "Municipio";
    chips.push({
      id: "muni",
      label: name,
      onRemove: () => setMunicipalityUuid(""),
    });
  }
  priceTypes.forEach((p) =>
    chips.push({
      id: `pt-${p}`,
      label: p,
      onRemove: () => setPriceTypes((prev) => prev.filter((x) => x !== p)),
    }),
  );
  if (minPrice || maxPrice)
    chips.push({
      id: "price",
      label: `C$${minPrice || "0"}–${maxPrice || "∞"}`,
      onRemove: () => {
        setMinPrice("");
        setMaxPrice("");
      },
    });
  Object.entries(facets).forEach(([key, values]) =>
    values.forEach((v) =>
      chips.push({
        id: `opt-${key}-${v}`,
        label: v,
        onRemove: () => toggleFacet(key, v),
      }),
    ),
  );
  boolAttrs.forEach((a) => {
    if (boolVals[a.key])
      chips.push({
        id: `bool-${a.key}`,
        label: a.label,
        onRemove: () => setBool(a.key, false),
      });
  });
  numberAttrs.forEach((a) => {
    if (numVals[a.key])
      chips.push({
        id: `num-${a.key}`,
        label: `${a.label}: ${numVals[a.key]}+`,
        onRemove: () => setNum(a.key, ""),
      });
  });

  return {
    // estado + setters de filtros simples
    search,
    setSearch,
    workUuid,
    onWorkChange,
    verifiedOnly,
    setVerifiedOnly,
    bilingual,
    setBilingual,
    handlesEmergencies,
    setHandlesEmergencies,
    languages,
    setLanguages,
    cityUuid,
    onCityChange,
    municipalityUuid,
    setMunicipalityUuid,
    minRating,
    setMinRating,
    priceTypes,
    togglePriceType,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    // atributos del oficio
    facets,
    toggleFacet,
    boolVals,
    setBool,
    numVals,
    setNum,
    selectAttrs,
    numberAttrs,
    boolAttrs,
    // catálogos
    workOptions,
    cityOptions,
    muniOptions,
    // resultados + estado de carga
    professionals,
    total: professionals.length,
    resultsCount: results.length,
    loading,
    isPending,
    // chips + acciones globales
    chips,
    clearAll,
  };
};

export type ExploreFiltersApi = ReturnType<typeof useExploreFilters>;
