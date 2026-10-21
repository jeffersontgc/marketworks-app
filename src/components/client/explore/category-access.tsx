import React from "react";
import { useQuery } from "@apollo/client";
import { Wrench } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { POPULAR_WORKS } from "@/utils/querys";
import ExploreSection from "./explore-section";

const POPULAR_WORKS_LIMIT = 12;
const REMOTE_URL_PATTERN = /^https?:\/\//;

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
  const { data, error, refetch } = useQuery<{ popularWorks: Work[] }>(POPULAR_WORKS, {
    variables: { limit: POPULAR_WORKS_LIMIT },
    fetchPolicy: "cache-and-network",
  });
  const works = data?.popularWorks ?? [];
  const hasError = !!error && works.length === 0;

  if (!hasError && works.length === 0) return null;

  return (
    <ExploreSection title="Categorías" gap={14} hasError={hasError} onRetry={() => refetch()}>
      {works.map((work) => (
        <Pressable
          key={work.uuid}
          onPress={() => onSelect(work.uuid)}
          accessibilityRole="button"
          accessibilityLabel={`Buscar ${work.name}`}
          style={{ width: 76 }}
          className="items-center gap-1.5 active:opacity-70"
        >
          <View className="h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-coral/10">
            {work.iconUrl && REMOTE_URL_PATTERN.test(work.iconUrl) ? (
              <Image source={work.iconUrl} style={{ width: 64, height: 64 }} />
            ) : (
              <Wrench color="#ff6a4c" size={26} />
            )}
          </View>
          <Text
            className="text-center font-sans-medium text-xs text-ink/70"
            numberOfLines={2}
          >
            {work.name}
          </Text>
        </Pressable>
      ))}
    </ExploreSection>
  );
};

export default CategoryAccess;
