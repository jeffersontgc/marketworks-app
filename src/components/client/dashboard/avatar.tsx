import React from "react";
import { View, Text } from "@/tw";
import { Image } from "@/tw/image";
import { getInitials } from "@/utils/utils";

interface Props {
  src?: string | null;
  f: string;
  l: string;
  size?: number;
}

/** Avatar del profesional (foto o iniciales) para el panel del cliente. */
const Avatar: React.FC<Props> = ({ src, f, l, size = 56 }) => (
  <View
    className="items-center justify-center overflow-hidden rounded-2xl bg-ink"
    style={{ width: size, height: size }}
  >
    {src ? (
      <Image source={src} style={{ width: size, height: size }} />
    ) : (
      <Text className="font-display text-base text-white">
        {getInitials(f, l) || "?"}
      </Text>
    )}
  </View>
);

export default Avatar;
