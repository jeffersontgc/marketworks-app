import React from "react";
import { ScrollView } from "react-native";
import { View, Text } from "@/tw";
import ErrorState from "@/components/ui/error-state";

const SECTION_ERROR_MESSAGE = "No se pudo cargar esta sección.";

interface ExploreSectionProps {
  title: string;
  /** Hay un error y no hay datos que mostrar. */
  hasError?: boolean;
  onRetry?: () => void;
  /** Separación entre tarjetas del carrusel. */
  gap?: number;
  children: React.ReactNode;
}

/** Sección de descubrimiento: título + carrusel horizontal, o error con reintentar. */
const ExploreSection: React.FC<ExploreSectionProps> = ({
  title,
  hasError,
  onRetry,
  gap = 12,
  children,
}) => (
  <View className="gap-2.5">
    <Text className="font-display text-lg text-ink">{title}</Text>
    {hasError ? (
      <ErrorState compact message={SECTION_ERROR_MESSAGE} onRetry={onRetry} />
    ) : (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap, paddingRight: 4, paddingVertical: 2 }}
      >
        {children}
      </ScrollView>
    )}
  </View>
);

export default ExploreSection;
