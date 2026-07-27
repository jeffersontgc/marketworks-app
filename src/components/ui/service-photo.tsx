import React from "react";
import { View, Text } from "@/tw";
import { Image } from "@/tw/image";

interface Props {
  uri?: string | null;
  /** Alto de la imagen/placeholder (ignorado si `fill`). */
  height?: number;
  /** Ocupa todo el contenedor padre (absolute inset-0) en vez de un alto fijo. */
  fill?: boolean;
  className?: string;
}

const FILL = {
  position: "absolute" as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};

/**
 * Foto (banner) de un servicio. Si no hay foto, muestra un placeholder gris con
 * la marca "MarketWorks" al centro. Con `fill` ocupa todo el contenedor padre.
 */
const ServicePhoto: React.FC<Props> = ({
  uri,
  height = 180,
  fill = false,
  className = "",
}) => {
  const containerStyle = fill ? FILL : { height };
  const imageStyle = fill
    ? { width: "100%" as const, height: "100%" as const }
    : { width: "100%" as const, height };

  if (uri) {
    return (
      <View className={`overflow-hidden ${className}`} style={containerStyle}>
        <Image source={uri} style={imageStyle} />
      </View>
    );
  }
  return (
    <View
      className={`items-center justify-center ${className}`}
      style={[containerStyle, { backgroundColor: "#e7e4ec" }]}
    >
      <Text className="font-display text-2xl text-ink/25">
        Market<Text className="text-ink/15">Works</Text>
      </Text>
    </View>
  );
};

export default ServicePhoto;
