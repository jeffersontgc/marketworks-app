import React from "react";
import type { ApolloError } from "@apollo/client";
import { View, Text } from "@/tw";
import Loader from "@/components/ui/loader";
import ErrorState from "@/components/ui/error-state";
import { friendlyError } from "@/lib/errors";

interface NearbyEmptyStateProps {
  isLoading: boolean;
  error?: ApolloError;
  radiusKm: number;
  hasFilters: boolean;
  onRetry: () => void;
}

/** Cargando, error o "nadie cerca" (la salida está a la vista: el radio y los chips). */
const NearbyEmptyState: React.FC<NearbyEmptyStateProps> = ({
  isLoading,
  error,
  radiusKm,
  hasFilters,
  onRetry,
}) => {
  if (isLoading) return <Loader label="Buscando profesionales cerca…" />;
  if (error) {
    return (
      <View className="px-[18px] py-4">
        <ErrorState
          compact
          message={friendlyError(error, "No se pudieron cargar los profesionales cercanos.")}
          onRetry={onRetry}
        />
      </View>
    );
  }
  return (
    <View className="items-center px-[18px] py-6">
      <Text className="text-center font-sans-bold text-[15px] text-ink">
        {`Nadie en ${radiusKm} km${hasFilters ? " con esos filtros" : ""}`}
      </Text>
      <Text className="mt-1 text-center font-sans text-[13px] text-ink/60">
        Amplíe el radio o quite un filtro.
      </Text>
    </View>
  );
};

export default NearbyEmptyState;
