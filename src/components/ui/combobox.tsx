import React from "react";
import { FlatList } from "react-native";
import { ChevronDown, Check as CheckIcon } from "lucide-react-native";
import clsx from "clsx";
import { View, Text, Pressable } from "@/tw";
import Modal from "./modal";
import Button from "./button";

export interface ComboboxOption {
  value: string;
  label: string;
}

interface Props {
  label: string;
  options: ComboboxOption[];
  /** string para single; string[] para multi. */
  value: string | string[];
  onChange: (value: string | string[]) => void;
  isMulti?: boolean;
  placeholder?: string;
  isDisabled?: boolean;
  error?: string;
  hideLabel?: boolean;
  /** Solo por paridad de API con la web (no se usa en RN). */
  instanceId?: string;
  className?: string;
}

/**
 * Select del sistema (port del `Combobox` web). En RN abre un modal con una
 * lista seleccionable (single o multi). Misma API de strings que la web.
 * Altura del disparador igual a los inputs (~50px).
 */
const Combobox: React.FC<Props> = ({
  label,
  options,
  value,
  onChange,
  isMulti,
  placeholder = "Selecciona",
  isDisabled,
  error,
  hideLabel,
  className,
}) => {
  const [open, setOpen] = React.useState(false);

  const selectedValues = isMulti
    ? Array.isArray(value)
      ? value
      : []
    : typeof value === "string" && value
      ? [value]
      : [];

  const displayText =
    selectedValues.length === 0
      ? placeholder
      : options
          .filter((o) => selectedValues.includes(o.value))
          .map((o) => o.label)
          .join(", ");

  const isSelected = (v: string) => selectedValues.includes(v);

  const handleSelect = (v: string) => {
    if (isMulti) {
      const next = isSelected(v)
        ? selectedValues.filter((x) => x !== v)
        : [...selectedValues, v];
      onChange(next);
    } else {
      onChange(v);
      setOpen(false);
    }
  };

  return (
    <View className={className}>
      {!hideLabel && (
        <Text className="mb-1.5 font-sans text-sm font-medium text-ink">
          {label}
        </Text>
      )}

      <Pressable
        accessibilityRole="button"
        disabled={isDisabled}
        onPress={() => setOpen(true)}
        className={clsx(
          "min-h-[50px] flex-row items-center justify-between rounded-2xl border bg-white px-4 py-3",
          error ? "border-destructive" : "border-ink/20",
          isDisabled && "opacity-50",
        )}
      >
        <Text
          className={clsx(
            "flex-1 font-sans text-base",
            selectedValues.length ? "text-ink" : "text-ink/40",
          )}
          numberOfLines={1}
        >
          {displayText}
        </Text>
        <ChevronDown size={18} color="#1e1b2e80" />
      </Pressable>

      {error ? (
        <Text className="mt-1.5 font-sans text-sm text-destructive">{error}</Text>
      ) : null}

      <Modal open={open} onClose={() => setOpen(false)} title={label}>
        <FlatList
          data={options}
          keyExtractor={(o) => o.value}
          style={{ maxHeight: 360 }}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => (
            <View className="h-px bg-ink/5" />
          )}
          ListEmptyComponent={
            <Text className="py-6 text-center font-sans text-sm text-ink/50">
              Sin opciones
            </Text>
          }
          renderItem={({ item }) => {
            const active = isSelected(item.value);
            return (
              <Pressable
                onPress={() => handleSelect(item.value)}
                className="flex-row items-center justify-between py-3 active:opacity-70"
              >
                <Text
                  className={clsx(
                    "flex-1 font-sans text-base",
                    active ? "font-bold text-ink" : "text-ink/80",
                  )}
                >
                  {item.label}
                </Text>
                {active && <CheckIcon size={18} color="#ff6a4c" strokeWidth={3} />}
              </Pressable>
            );
          }}
        />
        {isMulti && (
          <Button className="mt-4" fullWidth onPress={() => setOpen(false)}>
            Listo
          </Button>
        )}
      </Modal>
    </View>
  );
};

export default Combobox;
