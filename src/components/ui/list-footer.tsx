import React from "react";
import Loader from "@/components/ui/loader";
import { View, Text } from "@/tw";

interface Props {
  /** Cargando la siguiente página (scroll infinito). */
  loadingMore?: boolean;
  /** Ya no hay más resultados que cargar. */
  end?: boolean;
  /** Texto de fin de lista. */
  endLabel?: string;
}

/**
 * Pie estándar para listas con scroll infinito: mientras carga otra página
 * muestra el spinner + "Cargando…" centrado; cuando ya no hay más resultados
 * muestra un aviso de fin de lista. Único footer de paginación de la app.
 */
const ListFooter: React.FC<Props> = ({
  loadingMore,
  end,
  endLabel = "Se han cargado todos los resultados",
}) => {
  if (loadingMore) {
    return (
      <Loader inline size="md" label="Cargando…" className="justify-center py-6" />
    );
  }
  if (end) {
    return (
      <View className="items-center py-6">
        <Text className="font-sans text-sm text-ink/45">{endLabel}</Text>
      </View>
    );
  }
  return null;
};

export default ListFooter;
