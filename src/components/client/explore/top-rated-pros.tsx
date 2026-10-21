import React from "react";
import { useQuery } from "@apollo/client";
import { TOP_RATED_PROFESSIONALS } from "@/utils/querys";
import ProMiniCard, { type MiniPro } from "@/components/client/explore/pro-mini-card";
import ExploreSection from "./explore-section";

const TOP_RATED_LIMIT = 8;

interface TopRatedProfessional {
  uuid: string;
  firstname: string;
  lastname: string;
  pictureProfile?: string | null;
  isVerified?: boolean | null;
  rating?: number | null;
  reviewsCount?: number | null;
  hasActivePromo?: boolean | null;
  city?: { name: string } | null;
  workType?: { name: string } | null;
}

const toMiniPro = (professional: TopRatedProfessional): MiniPro => ({
  uuid: professional.uuid,
  firstname: professional.firstname,
  lastname: professional.lastname,
  pictureProfile: professional.pictureProfile,
  isVerified: professional.isVerified,
  rating: professional.rating,
  reviewsCount: professional.reviewsCount,
  cityName: professional.city?.name ?? null,
  profession: professional.workType?.name ?? null,
  hasPromo: professional.hasActivePromo,
});

interface Props {
  onPress: (uuid: string) => void;
}

/** Sección "Mejor calificados": profesionales ordenados por rating + reseñas. */
const TopRatedPros: React.FC<Props> = ({ onPress }) => {
  const { data, error, refetch } = useQuery<{ topRatedProfessionals: TopRatedProfessional[] }>(
    TOP_RATED_PROFESSIONALS,
    { variables: { limit: TOP_RATED_LIMIT }, fetchPolicy: "cache-and-network" },
  );
  const professionals = React.useMemo(
    () => (data?.topRatedProfessionals ?? []).map(toMiniPro),
    [data],
  );
  const hasError = !!error && professionals.length === 0;

  if (!hasError && professionals.length === 0) return null;

  return (
    <ExploreSection title="Mejor calificados" hasError={hasError} onRetry={() => refetch()}>
      {professionals.map((professional) => (
        <ProMiniCard key={professional.uuid} pro={professional} onPress={onPress} />
      ))}
    </ExploreSection>
  );
};

export default TopRatedPros;
