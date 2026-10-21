import React from "react";
import { useQuery } from "@apollo/client";
import { POPULAR_SERVICES } from "@/utils/querys";
import PopularServiceCard from "@/components/client/explore/popular-service-card";
import ExploreSection from "./explore-section";
import type { PopularService } from "./types";

const POPULAR_SERVICES_LIMIT = 8;

interface Props {
  onPress: (serviceUuid: string) => void;
}

/** Sección "Populares": servicios con más reservas (query del backend). */
const PopularServices: React.FC<Props> = ({ onPress }) => {
  const { data, error, refetch } = useQuery<{ popularServices: PopularService[] }>(
    POPULAR_SERVICES,
    { variables: { limit: POPULAR_SERVICES_LIMIT }, fetchPolicy: "cache-and-network" },
  );
  const services = data?.popularServices ?? [];
  const hasError = !!error && services.length === 0;

  if (!hasError && services.length === 0) return null;

  return (
    <ExploreSection title="Populares" hasError={hasError} onRetry={() => refetch()}>
      {services.map((service) => (
        <PopularServiceCard key={service.uuid} service={service} onPress={onPress} />
      ))}
    </ExploreSection>
  );
};

export default PopularServices;
