import React from "react";
import { useQuery } from "@apollo/client";
import { Sparkles } from "lucide-react-native";
import { View, Text } from "@/tw";
import { WORK_ATTRIBUTES } from "@/utils/querys";
import Combobox from "@/components/ui/combobox";
import TextField from "@/components/ui/text-field";
import Switch from "@/components/ui/switch";
import Loader from "@/components/ui/loader";

export interface AttrValue {
  optionValues?: string[];
  valueText?: string;
  valueNumber?: number;
  valueBool?: boolean;
}
export type AttrValues = Record<string, AttrValue>;

interface AttrOption {
  value: string;
  label: string;
}
interface WorkAttr {
  uuid: string;
  key: string;
  label: string;
  type: "SINGLE_SELECT" | "MULTI_SELECT" | "BOOLEAN" | "NUMBER" | "TEXT";
  unit?: string | null;
  helpText?: string | null;
  sortOrder: number;
  dependsOnKey?: string | null;
  dependsOnValue?: string | null;
  options?: AttrOption[] | null;
}

interface Props {
  workUuid?: string;
  value: AttrValues;
  onChange: (next: AttrValues) => void;
}

const isFilled = (a: WorkAttr, v?: AttrValue): boolean => {
  if (!v) return false;
  switch (a.type) {
    case "SINGLE_SELECT":
    case "MULTI_SELECT":
      return !!v.optionValues && v.optionValues.length > 0;
    case "NUMBER":
      return v.valueNumber != null && !Number.isNaN(v.valueNumber);
    case "TEXT":
      return !!v.valueText && v.valueText.trim() !== "";
    case "BOOLEAN":
      return v.valueBool != null;
  }
};

/** Formulario dinámico de atributos por oficio (port del web). */
const ServiceAttributesForm: React.FC<Props> = ({ workUuid, value, onChange }) => {
  const { data, loading } = useQuery(WORK_ATTRIBUTES, {
    variables: { uuid: workUuid ?? "" },
    skip: !workUuid,
    fetchPolicy: "cache-first",
  });

  const attributes: WorkAttr[] = React.useMemo(
    () => [...(data?.work?.attributes ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [data],
  );

  const setValue = (key: string, patch: AttrValue) => {
    onChange({ ...value, [key]: { ...value[key], ...patch } });
  };

  const isVisible = (a: WorkAttr): boolean => {
    if (!a.dependsOnKey || !a.dependsOnValue) return true;
    const parent = value[a.dependsOnKey];
    return !!parent?.optionValues?.includes(a.dependsOnValue);
  };

  const visible = attributes.filter(isVisible);
  const filledCount = visible.filter((a) => isFilled(a, value[a.key])).length;
  const total = visible.length;
  const percent = total === 0 ? 0 : Math.round((filledCount / total) * 100);

  if (!workUuid) return null;
  if (loading && attributes.length === 0) {
    return <Loader inline size="sm" label="Cargando detalles del oficio…" />;
  }
  if (attributes.length === 0) return null;

  return (
    <View className="gap-4">
      {/* Medidor de completitud */}
      <View className="rounded-2xl border border-ink/10 bg-mist/60 p-4">
        <View className="flex-row items-center gap-2">
          <Sparkles color="#ff6a4c" size={16} />
          <Text className="font-sans text-sm font-bold text-ink">
            Detalles de tu especialidad
          </Text>
          <Text className="ml-auto font-sans text-sm text-ink/60">{percent}%</Text>
        </View>
        <View className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ink/10">
          <View className="h-full rounded-full bg-coral" style={{ width: `${percent}%` }} />
        </View>
        <Text className="mt-2 font-sans text-xs text-ink/60">
          Es opcional, pero entre más detalles, más y mejores clientes te encuentran.
        </Text>
      </View>

      {/* Campos dinámicos */}
      <View className="gap-4">
        {visible.map((a) => {
          const v = value[a.key];

          if (a.type === "BOOLEAN") {
            return (
              <Switch
                key={a.uuid}
                label={a.label}
                description={a.helpText ?? undefined}
                checked={v?.valueBool ?? false}
                onChange={(checked) => setValue(a.key, { valueBool: checked })}
              />
            );
          }

          if (a.type === "NUMBER") {
            return (
              <TextField
                key={a.uuid}
                label={a.unit ? `${a.label} (${a.unit})` : a.label}
                keyboardType="numeric"
                helper={a.helpText ?? undefined}
                value={v?.valueNumber != null ? String(v.valueNumber) : ""}
                onChangeText={(t) => {
                  const n = parseFloat(t);
                  setValue(a.key, { valueNumber: Number.isNaN(n) ? undefined : n });
                }}
              />
            );
          }

          if (a.type === "TEXT") {
            return (
              <TextField
                key={a.uuid}
                label={a.label}
                helper={a.helpText ?? undefined}
                value={v?.valueText ?? ""}
                onChangeText={(t) => setValue(a.key, { valueText: t })}
              />
            );
          }

          const isMulti = a.type === "MULTI_SELECT";
          const options = (a.options ?? []).map((o) => ({ value: o.value, label: o.label }));
          return (
            <Combobox
              key={a.uuid}
              label={a.label}
              isMulti={isMulti}
              options={options}
              placeholder="Seleccioná…"
              value={isMulti ? (v?.optionValues ?? []) : (v?.optionValues?.[0] ?? "")}
              onChange={(val) =>
                setValue(a.key, {
                  optionValues: isMulti
                    ? (val as string[])
                    : val
                      ? [val as string]
                      : [],
                })
              }
            />
          );
        })}
      </View>
    </View>
  );
};

export default ServiceAttributesForm;
