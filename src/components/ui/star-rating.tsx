import React from "react";
import { Star } from "lucide-react-native";
import { View, Pressable } from "@/tw";

const STAR_POSITIONS = [1, 2, 3, 4, 5];
const CORAL = "#ff6a4c";

interface Props {
  rating: number;
  size?: number;
  /** Si se pasa, las estrellas se pueden tocar para calificar. */
  onChange?: (rating: number) => void;
}

/**
 * Calificación de 1 a 5 estrellas (coral). Solo lectura por defecto; con
 * `onChange` es el selector de calificación (cada estrella es un botón).
 */
const StarRating: React.FC<Props> = ({ rating, size = 13, onChange }) => {
  if (!onChange) {
    return (
      <View
        className="flex-row gap-0.5"
        accessible
        accessibilityLabel={`${rating} de 5 estrellas`}
      >
        {STAR_POSITIONS.map((position) => (
          <Star
            key={position}
            color={CORAL}
            fill={position <= rating ? CORAL : "transparent"}
            size={size}
          />
        ))}
      </View>
    );
  }

  return (
    <View className="flex-row gap-1.5" accessibilityRole="radiogroup">
      {STAR_POSITIONS.map((position) => (
        <Pressable
          key={position}
          onPress={() => onChange(position)}
          hitSlop={4}
          accessibilityRole="radio"
          accessibilityState={{ checked: position === rating }}
          accessibilityLabel={`${position} ${position === 1 ? "estrella" : "estrellas"}`}
          className="active:opacity-70"
        >
          <Star color={CORAL} fill={position <= rating ? CORAL : "transparent"} size={size} />
        </Pressable>
      ))}
    </View>
  );
};

export default StarRating;
