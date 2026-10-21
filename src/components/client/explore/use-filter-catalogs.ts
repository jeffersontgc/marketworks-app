import React from "react";
import { useQuery } from "@apollo/client";
import { WORKS, WORK_ATTRIBUTES, CITIES, MUNICIPALITIES } from "@/utils/querys";
import type { SelectOption, WorkAttr } from "./types";

interface NamedEntity {
  uuid: string;
  name: string;
}

const toOptions = (entities: NamedEntity[]): SelectOption[] =>
  entities.map((entity) => ({ value: entity.uuid, label: entity.name }));

const isSelectAttribute = (attribute: WorkAttr) =>
  (attribute.type === "SINGLE_SELECT" || attribute.type === "MULTI_SELECT") &&
  (attribute.options?.length ?? 0) > 0;

/** Catálogos de la búsqueda (oficios, departamentos, municipios) + atributos filtrables del oficio. */
export const useFilterCatalogs = (workUuid: string, cityUuid: string) => {
  const { data: worksData } = useQuery<{ works: { data: NamedEntity[] } }>(WORKS, {
    fetchPolicy: "cache-first",
  });
  const { data: citiesData } = useQuery<{ cities: NamedEntity[] }>(CITIES, {
    fetchPolicy: "cache-first",
  });
  const { data: municipalitiesData } = useQuery<{ municipalities: NamedEntity[] }>(
    MUNICIPALITIES,
    { variables: { cityUuid }, skip: !cityUuid, fetchPolicy: "cache-first" },
  );
  const { data: attributesData } = useQuery<{ work: { attributes: WorkAttr[] } | null }>(
    WORK_ATTRIBUTES,
    { variables: { uuid: workUuid }, skip: !workUuid, fetchPolicy: "cache-first" },
  );

  const workOptions = React.useMemo(() => toOptions(worksData?.works?.data ?? []), [worksData]);
  const cityOptions = React.useMemo(() => toOptions(citiesData?.cities ?? []), [citiesData]);
  const municipalityOptions = React.useMemo(
    () => toOptions(cityUuid ? (municipalitiesData?.municipalities ?? []) : []),
    [municipalitiesData, cityUuid],
  );

  const attributeGroups = React.useMemo(() => {
    const filterable = [...(attributesData?.work?.attributes ?? [])]
      .filter((attribute) => attribute.isFilterable)
      .sort((first, second) => first.sortOrder - second.sortOrder);
    return {
      selectAttrs: filterable.filter(isSelectAttribute),
      numberAttrs: filterable.filter((attribute) => attribute.type === "NUMBER"),
      booleanAttrs: filterable.filter((attribute) => attribute.type === "BOOLEAN"),
    };
  }, [attributesData]);

  // Sin oficio elegido no hay atributos (la query se salta pero la caché podría tener datos previos).
  const attributes = workUuid
    ? attributeGroups
    : { selectAttrs: [], numberAttrs: [], booleanAttrs: [] };

  return { workOptions, cityOptions, municipalityOptions, ...attributes };
};
