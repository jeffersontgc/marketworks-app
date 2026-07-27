import React from "react";
import { ScrollView } from "react-native";
import { useQuery } from "@apollo/client";
import { View, Text, Pressable } from "@/tw";
import { POPULAR_WORKS } from "@/utils/querys";
import { getWorkIcon } from "./work-icons";

interface Work {
  uuid: string;
  name: string;
  iconUrl?: string | null;
}

interface Props {
  onSelect: (workUuid: string) => void;
}

/** Acceso rápido por categoría (oficios más populares) con ícono. Tap → búsqueda. */
const CategoryAccess: React.FC<Props> = ({ onSelect }) => {
  const { data } = useQuery(POPULAR_WORKS, {
    variables: { limit: 12 },
    fetchPolicy: "cache-and-network",
  });
  const works: Work[] = data?.popularWorks ?? [];

  if (works.length === 0) return null;

  return (
    <View className="gap-2.5">
      <Text className="font-display text-lg text-ink">Categorías</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 14, paddingRight: 4, paddingVertical: 2 }}
      >
        {works.map((w) => {
          const Icon = getWorkIcon(w.iconUrl);

          return (
            <Pressable
              key={w.uuid}
              onPress={() => onSelect(w.uuid)}
              style={{ width: 76 }}
              className="items-center gap-1.5 active:opacity-70"
            >
              <View className="h-16 w-16 items-center justify-center rounded-2xl bg-coral/10">
                <Icon color="#ff6a4c" size={26} />
              </View>
              <Text
                className="text-center font-sans-medium text-xs text-ink/70"
                numberOfLines={2}
              >
                {w.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default CategoryAccess;
