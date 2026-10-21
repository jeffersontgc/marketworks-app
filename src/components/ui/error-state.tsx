import React from "react";
import clsx from "clsx";
import { AlertTriangle } from "lucide-react-native";
import { View, Text } from "@/tw";
import Button from "@/components/ui/button";

interface Props {
  /** Mensaje para el usuario (ya traducido a algo legible, p. ej. con `friendlyError`). */
  message: string;
  /** Si se pasa, muestra "Reintentar". */
  onRetry?: () => void;
  /** Versión compacta para secciones dentro de una pantalla. */
  compact?: boolean;
  className?: string;
}

const AMBER = "#f59e0b";

/**
 * Estado de error estándar (contraparte de `Loader`): ícono + mensaje + reintentar.
 * Para fallos de carga de datos; el feedback de acciones sigue siendo `useToast`.
 */
const ErrorState: React.FC<Props> = ({ message, onRetry, compact, className }) => (
  <View
    accessibilityRole="alert"
    className={clsx(
      "items-center rounded-3xl border border-dashed border-ink/15 bg-white",
      compact ? "gap-2 p-5" : "gap-3 p-8",
      className,
    )}
  >
    <AlertTriangle color={AMBER} size={compact ? 20 : 28} />
    <Text className="text-center font-sans text-sm text-ink/70">{message}</Text>
    {onRetry ? (
      <Button variant="secondary" onPress={onRetry}>
        Reintentar
      </Button>
    ) : null}
  </View>
);

export default ErrorState;
