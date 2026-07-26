import { useLocalSearchParams } from "expo-router";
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

  const { data, loading } = useQuery(PROFESSIONAL_PROFILE, {
    variables: { uuid: uuid ?? "" },
    skip: !uuid,
    fetchPolicy: "cache-and-network",
  });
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
