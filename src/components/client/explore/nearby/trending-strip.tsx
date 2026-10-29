import React from "react";
import { ScrollView } from "react-native";
import { useQuery } from "@apollo/client";
import { TrendingUp } from "lucide-react-native";
import { Text, Pressable } from "@/tw";
import { TRENDING_WORKS } from "@/utils/querys";
import type { TrendingWork } from "./nearby.types";

interface TrendingStripProps {
  cityUuid?: string | null;
  onSelectWork: (workUuid: string) => void;
}

/**
 * "En tendencia en su zona", dentro de la hoja: oficios que más crecen esta
 * semana. Sin tendencia real (poco volumen) la franja no se muestra.
 */
const TrendingStrip: React.FC<TrendingStripProps> = ({ cityUuid, onSelectWork }) => {
  const { data } = useQuery<{ trendingWorks: TrendingWork[] }>(TRENDING_WORKS, {
    variables: { cityUuid: cityUuid ?? undefined },
    fetchPolicy: "cache-and-network",
  });
  const trends = data?.trendingWorks ?? [];
  if (trends.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel="En tendencia en su zona"
      contentContainerStyle={{ gap: 8, paddingHorizontal: 18, paddingTop: 4, paddingBottom: 12 }}
    >
      {trends.map((trend) => (
        <Pressable
          key={trend.work.uuid}
          onPress={() => onSelectWork(trend.work.uuid)}
          accessibilityRole="button"
          accessibilityLabel={`${trend.work.name}, ${trend.growthPercent}% más esta semana`}
          className="min-h-[36px] flex-row items-center gap-1.5 rounded-xl bg-coral-soft px-3 py-2 active:opacity-80"
        >
          <TrendingUp color="#f2552f" size={14} />
          <Text className="font-sans-bold text-[12.5px] text-coral-dark">
            {`${trend.work.name} +${trend.growthPercent}%`}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
};

export default TrendingStrip;
