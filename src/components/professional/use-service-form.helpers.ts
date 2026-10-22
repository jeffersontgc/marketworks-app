import type { AttrValues } from "@/components/professional/service-attributes-form";

interface StoredAttributeValue {
  attributeKey: string;
  optionValues?: string[] | null;
  valueText?: string | null;
  valueNumber?: number | null;
  valueBool?: boolean | null;
}

/** Valores de atributos guardados en el servicio → estado del formulario dinámico. */
export const buildAttrValues = (
  attributeValues?: StoredAttributeValue[] | null,
): AttrValues =>
  Object.fromEntries(
    (attributeValues ?? []).map((value) => [
      value.attributeKey,
      {
        optionValues: value.optionValues ?? undefined,
        valueText: value.valueText ?? undefined,
        valueNumber: value.valueNumber ?? undefined,
        valueBool: value.valueBool ?? undefined,
      },
    ]),
  );
