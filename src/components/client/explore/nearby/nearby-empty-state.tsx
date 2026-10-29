import React from "react";
import type { ApolloError } from "@apollo/client";
import { MapPinOff } from "lucide-react-native";
import { View, Text } from "@/tw";
import Button from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import ErrorState from "@/components/ui/error-state";
import { friendlyError } from "@/lib/errors";
import { getNextRadiusKm } from "./nearby.helpers";

interface NearbyEmptyStateProps {
  isLoading: boolean;
  error?: ApolloError;
  radiusKm: number;
  hasFilters: boolean;
  onRetry: () => void;
  onExpandRadius: (radiusKm: number) => void;
  onClearFilters: () => void;
}

/** Cargando, error o "nadie cerca": siempre con una salida (ampliar radio o quitar filtros). */
const NearbyEmptyState: React.FC<NearbyEmptyStateProps> = ({
  isLoading,
  error,
  radiusKm,
  hasFilters,
  onRetry,
  onExpandRadius,
  onClearFilters,
}) => {
  if (isLoading) return <Loader label="Buscando profesionales cerca…" />;
  if (error) {
    return (
      <ErrorState
        compact
        message={friendlyError(error, "No se pudieron cargar los profesionales cercanos.")}
        onRetry={onRetry}
      />
    );
  }
  const nextRadiusKm = getNextRadiusKm(radiusKm);
  return (
    <View className="items-center rounded-3xl border border-ink/10 bg-white p-5">
      <View className="h-11 w-11 items-center justify-center rounded-2xl bg-cloud">
        <MapPinOff color="#1e1b2e99" size={22} />
      </View>
      <Text className="mt-3 text-center font-sans-bold text-ink">
        Nadie a menos de {radiusKm} km{hasFilters ? " con esos filtros" : ""}
      </Text>
      <Text className="mt-1 text-center font-sans text-xs text-ink/55">
        Amplíe la búsqueda o quite algún filtro para ver más profesionales.
      </Text>
      <View className="mt-4 flex-row flex-wrap justify-center gap-2">
        {nextRadiusKm ? (
          <Button onPress={() => onExpandRadius(nextRadiusKm)}>
            {`Ampliar a ${nextRadiusKm} km`}
          </Button>
        ) : null}
        {hasFilters ? (
          <Button variant="secondary" onPress={onClearFilters}>
            Quitar filtros
          </Button>
        ) : null}
      </View>
    </View>
  );
};

export default NearbyEmptyState;
