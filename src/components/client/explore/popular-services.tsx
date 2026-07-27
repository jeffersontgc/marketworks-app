import React from "react";
import { ScrollView } from "react-native";
import { useQuery } from "@apollo/client";
import { View, Text } from "@/tw";
import { POPULAR_SERVICES } from "@/utils/querys";
import PopularServiceCard from "@/components/client/explore/popular-service-card";
import type { PopularService } from "./types";

interface Props {
  onPress: (serviceUuid: string) => void;
}

/** Sección "Populares": servicios con más reservas (query del backend). */
const PopularServices: React.FC<Props> = ({ onPress }) => {
  const { data } = useQuery(POPULAR_SERVICES, {
    variables: { limit: 8 },
    fetchPolicy: "cache-and-network",
  });
  const services: PopularService[] = data?.popularServices ?? [];

  if (services.length === 0) return null;

  return (
    <View className="gap-2.5">
      <Text className="font-display text-lg text-ink">Populares</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, paddingRight: 4, paddingVertical: 2 }}
      >
        {services.map((s) => (
          <PopularServiceCard key={s.uuid} service={s} onPress={onPress} />
        ))}
      </ScrollView>
    </View>
  );
};

export default PopularServices;
