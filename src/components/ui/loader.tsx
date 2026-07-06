import React from "react";
import { ActivityIndicator } from "react-native";
import clsx from "clsx";
import { View, Text } from "@/tw";

interface Props {
  /** Texto bajo el spinner. Pasá "" para ocultarlo. */
  label?: string;
  size?: "sm" | "md" | "lg";
  /** Spinner + texto en una línea (para botones, contadores, etc.). */
  inline?: boolean;
  className?: string;
}

const SIZES = { sm: 16, md: 24, lg: 32 } as const;
const CORAL = "#ff6a4c";

/**
 * Loading estándar (port del `Loader` web). Centrado por defecto. Único estado
 * de carga de la app — no crear spinners ad-hoc.
 */
const Loader: React.FC<Props> = ({
  label = "Cargando…",
  size = "md",
  inline,
  className,
}) => {
  if (inline) {
    return (
      <View className={clsx("flex-row items-center gap-2", className)}>
        <ActivityIndicator size={SIZES[size]} color={CORAL} />
        {label ? <Text className="text-ink/60 text-base">{label}</Text> : null}
      </View>
    );
  }

  return (
    <View
      className={clsx(
        "min-h-[240px] w-full flex-1 items-center justify-center gap-3",
        className,
      )}
    >
      <ActivityIndicator size={SIZES[size]} color={CORAL} />
      {label ? <Text className="text-ink/60 text-sm">{label}</Text> : null}
    </View>
  );
};

export default Loader;
