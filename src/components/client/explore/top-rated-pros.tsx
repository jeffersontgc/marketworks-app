import React from "react";
import { ScrollView } from "react-native";
import { useQuery } from "@apollo/client";
import { View, Text } from "@/tw";
import { TOP_RATED_PROFESSIONALS } from "@/utils/querys";
import ProMiniCard, { type MiniPro } from "@/components/client/explore/pro-mini-card";

interface RawPro {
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

interface Props {
  onPress: (uuid: string) => void;
}

/** Sección "Mejor calificados": profesionales ordenados por rating + reseñas. */
const TopRatedPros: React.FC<Props> = ({ onPress }) => {
  const { data } = useQuery(TOP_RATED_PROFESSIONALS, {
    variables: { limit: 8 },
    fetchPolicy: "cache-and-network",
  });
  const pros: MiniPro[] = ((data?.topRatedProfessionals as RawPro[]) ?? []).map(
    (p) => ({
      uuid: p.uuid,
      firstname: p.firstname,
      lastname: p.lastname,
      pictureProfile: p.pictureProfile,
      isVerified: p.isVerified,
      rating: p.rating,
      reviewsCount: p.reviewsCount,
      cityName: p.city?.name ?? null,
      profession: p.workType?.name ?? null,
      hasPromo: p.hasActivePromo,
    }),
  );

  if (pros.length === 0) return null;

  return (
    <View className="gap-2.5">
      <Text className="font-display text-lg text-ink">Mejor calificados</Text>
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

export default TopRatedPros;
