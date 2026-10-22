import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import { ArrowLeft } from "lucide-react-native";
import { View, Pressable } from "@/tw";
import ServicePhoto from "@/components/ui/service-photo";

const HERO_HEIGHT = 260;
const CLOUD = "#f4f2f7";

interface Props {
  photo?: string | null;
  onBack: () => void;
  /** Acción opcional arriba a la derecha (p. ej. el corazón de favoritos). */
  rightAction?: React.ReactNode;
}

/**
 * Cabecera de detalle con la foto del servicio (o su placeholder) que se
 * desvanece hacia el fondo `cloud`, botón volver y una acción opcional.
 */
const PhotoHero: React.FC<Props> = ({ photo, onBack, rightAction }) => {
  const insets = useSafeAreaInsets();

  return (
    <View className="relative w-full" style={{ height: HERO_HEIGHT }}>
      <ServicePhoto uri={photo} fill />
      <Svg
        pointerEvents="none"
        width="100%"
        height="100%"
        style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
      >
        <Defs>
          <LinearGradient id="photoHeroFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={CLOUD} stopOpacity="0" />
            <Stop offset="0.45" stopColor={CLOUD} stopOpacity="0" />
            <Stop offset="1" stopColor={CLOUD} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#photoHeroFade)" />
      </Svg>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Volver"
        style={{ top: insets.top + 8 }}
        className="absolute left-4 h-10 w-10 items-center justify-center rounded-full bg-white/90 active:opacity-80"
      >
        <ArrowLeft color="#1e1b2e" size={20} />
      </Pressable>
      {rightAction ? (
        <View className="absolute right-4" style={{ top: insets.top + 8 }}>
          {rightAction}
        </View>
      ) : null}
    </View>
  );
};

export default PhotoHero;
