import React from "react";
import { View, Text } from "@/tw";
import { Image } from "@/tw/image";
import { getInitials } from "@/utils/utils";
import { NEARBY_AVATAR_TINTS } from "@/utils/data";
import { getStableIndex } from "./nearby.helpers";
import type { NearbyProfessional } from "./nearby.types";

interface NearbyAvatarProps {
  professional: NearbyProfessional["professional"];
  size: number;
}

/** Avatar redondo: foto, o iniciales sobre un tono de la marca propio de cada profesional. */
const NearbyAvatar: React.FC<NearbyAvatarProps> = ({ professional, size }) => (
  <View
    className="items-center justify-center overflow-hidden rounded-full"
    style={{
      width: size,
      height: size,
      backgroundColor:
        NEARBY_AVATAR_TINTS[getStableIndex(professional.uuid, NEARBY_AVATAR_TINTS.length)],
    }}
  >
    {professional.pictureProfile ? (
      <Image source={professional.pictureProfile} style={{ width: size, height: size }} />
    ) : (
      <Text className="font-display text-white" style={{ fontSize: Math.round(size * 0.36) }}>
        {getInitials(professional.firstname, professional.lastname)}
      </Text>
    )}
  </View>
);

export default React.memo(NearbyAvatar);
