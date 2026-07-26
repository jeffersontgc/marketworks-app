import React from "react";
import { ScrollView } from "react-native";
import { useQuery } from "@apollo/client";
import { View, Text } from "@/tw";
import { useAuth } from "@/context/auth";
import { EXPLORE_SERVICES } from "@/utils/querys";
import { groupByProfessional } from "@/components/client/explore/group";
import ProMiniCard, { type MiniPro } from "@/components/client/explore/pro-mini-card";
import type { ServiceResult } from "./types";

interface Props {
  onPress: (uuid: string) => void;
}

/** Sección "Cerca de usted": profesionales de la ciudad del cliente. */
const NearYou: React.FC<Props> = ({ onPress }) => {
  const { user } = useAuth();
  const cityUuid = user?.city?.uuid;
  const cityName = user?.city?.name;

  const { data } = useQuery(EXPLORE_SERVICES, {
    variables: { cityUuid, onlyActive: true, take: 30 },
    skip: !cityUuid,
    fetchPolicy: "cache-and-network",
  });

  const pros: MiniPro[] = React.useMemo(() => {
    const results: ServiceResult[] = data?.services?.data ?? [];
    return groupByProfessional(results).map((g) => ({
      uuid: g.uuid,
      firstname: g.firstname,
      lastname: g.lastname,
      pictureProfile: g.pictureProfile,
      isVerified: g.isVerified,
      rating: g.rating,
      reviewsCount: g.reviewsCount,
      cityName: g.cityName,
      profession: g.profession,
      // Sin chip de promo en "Cerca de usted": el foco es la cercanía.
    }));
  }, [data]);

  if (!cityUuid || pros.length === 0) return null;

  return (
    <View className="gap-2.5">
      <Text className="font-display text-lg text-ink">
        {cityName ? `Cerca de usted · ${cityName}` : "Cerca de usted"}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, paddingRight: 4, paddingVertical: 2 }}
      >
        {pros.map((p) => (
          <ProMiniCard key={p.uuid} pro={p} onPress={onPress} />
        ))}
      </ScrollView>
    </View>
  );
};

export default NearYou;
