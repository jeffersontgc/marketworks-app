import React from "react";
import { ScrollView } from "react-native";
import { useQuery } from "@apollo/client";
import { TrendingUp } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { TRENDING_WORKS } from "@/utils/querys";
import type { TrendingWork } from "./nearby.types";

interface TrendingStripProps {
  cityUuid?: string | null;
  cityName?: string | null;
  onSelectWork: (workUuid: string) => void;
}

/**
 * "En tendencia en su zona": oficios que más crecen esta semana. Si no hay
 * tendencia real (poco volumen), la franja no se muestra.
 */
const TrendingStrip: React.FC<TrendingStripProps> = ({ cityUuid, cityName, onSelectWork }) => {
  const { data } = useQuery<{ trendingWorks: TrendingWork[] }>(TRENDING_WORKS, {
    variables: { cityUuid: cityUuid ?? undefined },
    fetchPolicy: "cache-and-network",
  });
  const trends = data?.trendingWorks ?? [];
  if (trends.length === 0) return null;

  return (
    <View className="gap-2">
      <Text className="font-sans-bold text-sm text-ink">
        En tendencia{cityName ? ` en ${cityName}` : ""}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingRight: 4 }}
      >
        {trends.map((trend) => (
          <Pressable
            key={trend.work.uuid}
            onPress={() => onSelectWork(trend.work.uuid)}
            accessibilityRole="button"
            accessibilityLabel={`${trend.work.name}, ${trend.growthPercent}% más esta semana`}
            className="min-h-[40px] flex-row items-center gap-1.5 rounded-2xl bg-coral/15 px-3 active:opacity-80"
          >
            <TrendingUp color="#f2552f" size={15} />
            <Text className="font-sans-bold text-[13px] text-coral-dark">
              {trend.work.name} +{trend.growthPercent}%
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};

export default TrendingStrip;
