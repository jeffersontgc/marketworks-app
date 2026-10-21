import React from "react";
import { useQuery } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { EXPLORE_SERVICES } from "@/utils/querys";
import { groupByProfessional } from "@/components/client/explore/group";
import ProMiniCard, { type MiniPro } from "@/components/client/explore/pro-mini-card";
import ExploreSection from "./explore-section";
import type { ProGroup, ServiceResult } from "./types";

const NEAR_YOU_SERVICES_LIMIT = 30;

// Sin chip de promo en "Cerca de usted": el foco es la cercanía.
const toMiniPro = (group: ProGroup): MiniPro => ({
  uuid: group.uuid,
  firstname: group.firstname,
  lastname: group.lastname,
  pictureProfile: group.pictureProfile,
  isVerified: group.isVerified,
  rating: group.rating,
  reviewsCount: group.reviewsCount,
  cityName: group.cityName,
  profession: group.profession,
});

interface Props {
  onPress: (uuid: string) => void;
}

/** Sección "Cerca de usted": profesionales de la ciudad del cliente. */
const NearYou: React.FC<Props> = ({ onPress }) => {
  const { user } = useAuth();
  const cityUuid = user?.city?.uuid;
  const cityName = user?.city?.name;

  const { data, error, refetch } = useQuery<{ services: { data: ServiceResult[] } }>(
    EXPLORE_SERVICES,
    {
      variables: { cityUuid, onlyActive: true, take: NEAR_YOU_SERVICES_LIMIT },
      skip: !cityUuid,
      fetchPolicy: "cache-and-network",
    },
  );

  const professionals = React.useMemo(
    () => groupByProfessional(data?.services?.data ?? []).map(toMiniPro),
    [data],
  );
  const hasError = !!error && professionals.length === 0;

  if (!cityUuid || (!hasError && professionals.length === 0)) return null;

  return (
    <ExploreSection
      title={cityName ? `Cerca de usted · ${cityName}` : "Cerca de usted"}
      hasError={hasError}
      onRetry={() => refetch()}
    >
      {professionals.map((professional) => (
        <ProMiniCard key={professional.uuid} pro={professional} onPress={onPress} />
      ))}
    </ExploreSection>
  );
};

export default NearYou;
