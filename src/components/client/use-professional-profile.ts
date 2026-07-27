import React from "react";
import { useLocalSearchParams, useFocusEffect } from "expo-router";
import { useQuery } from "@apollo/client";
import { PROFESSIONAL_PROFILE, PROFESSIONAL_SERVICES } from "@/utils/querys";

export interface ProfileServiceItem {
  uuid: string;
  title: string;
  description: string;
  priceType: string;
  basePrice?: number | null;
  currency: string;
  promoActive?: boolean | null;
  effectivePrice?: number | null;
  work?: { name: string } | null;
}

/** Lógica del perfil público de un profesional visto por el cliente. */
export const useProfessionalProfile = () => {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();

  const { data, loading, refetch } = useQuery(PROFESSIONAL_PROFILE, {
    variables: { uuid: uuid ?? "" },
    skip: !uuid,
    fetchPolicy: "cache-and-network",
  });

  // Al volver a la pantalla (p. ej. después de dejar de seguir desde
  // "Siguiendo") refresca el perfil para reflejar el contador de seguidores.
  useFocusEffect(
    React.useCallback(() => {
      if (uuid) refetch();
    }, [uuid, refetch]),
  );
  const { data: svcData, loading: svcLoading } = useQuery(
    PROFESSIONAL_SERVICES,
    {
      variables: { professionalUuid: uuid ?? "" },
      skip: !uuid,
      fetchPolicy: "cache-and-network",
    },
  );

  const pro = data?.user;
  const services: ProfileServiceItem[] = svcData?.services?.data ?? [];

  const location = [pro?.municipality?.name, pro?.city?.name]
    .filter(Boolean)
    .join(", ");
  const languages: string[] = pro?.languages ?? [];

  return { loading, pro, services, svcLoading, location, languages };
};
