import React from "react";
import { useQuery } from "@apollo/client";
import { CITIES, MUNICIPALITIES } from "@/utils/querys";
import Combobox from "@/components/ui/combobox";

interface Props {
  cityUuid: string;
  municipalityUuid: string;
  onCityChange: (uuid: string) => void;
  onMunicipalityChange: (uuid: string) => void;
  cityError?: string;
  municipalityError?: string;
}

/**
 * Selección de departamento (ciudad) + municipio para el registro. El municipio
 * depende de la ciudad elegida. Ambos obligatorios (validados por el form padre).
 */
const RegionFields: React.FC<Props> = ({
  cityUuid,
  municipalityUuid,
  onCityChange,
  onMunicipalityChange,
  cityError,
  municipalityError,
}) => {
  const { data: citiesData } = useQuery(CITIES, { fetchPolicy: "cache-first" });
  const cityOptions = (citiesData?.cities ?? []).map(
    (c: { uuid: string; name: string }) => ({ value: c.uuid, label: c.name }),
  );

  const { data: munisData } = useQuery(MUNICIPALITIES, {
    variables: { cityUuid },
    skip: !cityUuid,
    fetchPolicy: "cache-first",
  });
  const muniOptions = (munisData?.municipalities ?? []).map(
    (m: { uuid: string; name: string }) => ({ value: m.uuid, label: m.name }),
  );

  return (
    <>
      <Combobox
        label="Departamento"
        options={cityOptions}
        value={cityUuid}
        onChange={(v) => onCityChange(v as string)}
        placeholder="Seleccione su departamento"
        error={cityError}
      />
      <Combobox
        label="Municipio"
        options={muniOptions}
        value={municipalityUuid}
        onChange={(v) => onMunicipalityChange(v as string)}
        placeholder={cityUuid ? "Seleccione su municipio" : "Elija primero el departamento"}
        isDisabled={!cityUuid}
        error={municipalityError}
      />
    </>
  );
};

export default RegionFields;
