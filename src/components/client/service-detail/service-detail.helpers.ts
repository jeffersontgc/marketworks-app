import { SUMMARIZED_ATTRIBUTE_KEYS } from "@/utils/data";
import { renderAttrValue, type AttrValue } from "@/utils/utils";
import type { SavedAddress, ServiceDetail, ServiceHighlights } from "./types";

const EXPERIENCE_KEY = "experiencia_anios";
const HOME_SERVICE_KEY = "a_domicilio";
const WARRANTY_KEY = "garantia";
const EMERGENCIES_KEY = "emergencias";

const findAttribute = (values: AttrValue[], key: string) =>
  values.find((value) => value.attributeKey === key);

/** Atributos que se resumen como badges (experiencia, domicilio, garantía…). */
export const getServiceHighlights = (service: ServiceDetail): ServiceHighlights => {
  const values = service.attributeValues ?? [];
  const professional = service.professional;
  return {
    yearsOfExperience: findAttribute(values, EXPERIENCE_KEY)?.valueNumber ?? null,
    isHomeService: !!findAttribute(values, HOME_SERVICE_KEY)?.valueBool,
    hasWarranty: !!findAttribute(values, WARRANTY_KEY)?.valueBool,
    handlesEmergencies: !!(
      findAttribute(values, EMERGENCIES_KEY)?.valueBool ?? professional.handlesEmergencies
    ),
    languages: professional.languages ?? [],
  };
};

/** Atributos con valor que NO se resumen en badges (van al desglose). */
export const getDetailValues = (service: ServiceDetail): AttrValue[] =>
  (service.attributeValues ?? []).filter(
    (value) =>
      !SUMMARIZED_ATTRIBUTE_KEYS.has(value.attributeKey) && renderAttrValue(value) !== null,
  );

/** "Municipio, Departamento" del profesional (vacío si no tiene). */
export const getLocationLabel = (service: ServiceDetail): string =>
  [service.professional.municipality?.name, service.professional.city?.name]
    .filter(Boolean)
    .join(", ");

/** Dirección predeterminada del cliente, o la primera si no marcó ninguna. */
export const getDefaultAddressUuid = (addresses: SavedAddress[]): string =>
  (addresses.find((address) => address.isDefault) ?? addresses[0])?.uuid ?? "";

/** Toma día/mes/año de `picked` conservando la hora de `base`. */
export const withDateOf = (base: Date, picked: Date): Date => {
  const result = new Date(base);
  result.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
  return result;
};

/** Toma hora/minutos de `picked` conservando el día de `base`. */
export const withTimeOf = (base: Date, picked: Date): Date => {
  const result = new Date(base);
  result.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
  return result;
};

/** Mañana a la hora en punto actual: fecha propuesta por defecto al contactar. */
export const getDefaultContactDate = (): Date => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setMinutes(0, 0, 0);
  return date;
};
