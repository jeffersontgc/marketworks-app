import React from "react";
import { Heart } from "lucide-react-native";
import { Pressable } from "@/tw";

interface Props {
  active: boolean;
  onPress: () => void;
  /** Tamaño del ícono (el área táctil se completa con hitSlop a ≥44pt). */
  size?: number;
  /** Sobre una foto: contorno blanco cuando no está marcado (sin fondo). */
  overlay?: boolean;
  accessibilityLabel?: string;
}

const RED = "#dc2626";

/**
 * Corazón de favorito: solo el ícono (sin fondo). Sin marcar → contorno
 * (blanco sobre fotos, gris sobre claro); marcado → borde y relleno ROJOS.
 * El estado y el toggle vienen de `useFavorites` (una sola fuente).
 */
const FavoriteHeart: React.FC<Props> = ({
  active,
  onPress,
  size = 22,
  overlay = false,
  accessibilityLabel,
}) => (
  <Pressable
    onPress={onPress}
    hitSlop={12}
    accessibilityRole="button"
    accessibilityLabel={
      accessibilityLabel ??
      (active ? "Quitar de favoritos" : "Agregar a favoritos")
    }
    className="items-center justify-center active:opacity-70"
  >
    <Heart
      color={active ? RED : overlay ? "#ffffff" : "#1e1b2e73"}
      fill={active ? RED : "transparent"}
      size={size}
      strokeWidth={2.2}
    />
  </Pressable>
);

export default FavoriteHeart;
