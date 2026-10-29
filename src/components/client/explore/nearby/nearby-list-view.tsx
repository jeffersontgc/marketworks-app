import React from "react";
import { FlatList } from "react-native";
import type { ApolloError } from "@apollo/client";
import NearbyListCard from "./nearby-list-card";
import NearbyEmptyState from "./nearby-empty-state";
import { View } from "@/tw";
import type { NearbyProfessional } from "./nearby.types";

interface NearbyListViewProps {
  professionals: NearbyProfessional[];
  /** Alto del buscador + filtros flotantes que quedan encima. */
  topInset: number;
  onOpenProfessional: (uuid: string) => void;
  radiusKm: number;
  isLoading: boolean;
  error?: ApolloError;
  hasFilters: boolean;
  onRetry: () => void;
}

const extractProfessionalKey = (item: NearbyProfessional) => item.professional.uuid;

/** Vista Lista: las mismas personas que el mapa, en tarjetas con portada. */
const NearbyListView: React.FC<NearbyListViewProps> = ({
  professionals,
  topInset,
  onOpenProfessional,
  radiusKm,
  isLoading,
  error,
  hasFilters,
  onRetry,
}) => (
  <View className="absolute inset-0 bg-cloud">
  <FlatList
    data={professionals}
    keyExtractor={extractProfessionalKey}
    showsVerticalScrollIndicator={false}
    contentContainerStyle={{ paddingTop: topInset + 8, paddingBottom: 16 }}
    renderItem={({ item }) => <NearbyListCard item={item} onPress={onOpenProfessional} />}
    ListEmptyComponent={
      <NearbyEmptyState
        isLoading={isLoading}
        error={error}
        radiusKm={radiusKm}
        hasFilters={hasFilters}
        onRetry={onRetry}
      />
    }
  />
  </View>
);

export default NearbyListView;
