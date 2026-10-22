import React from "react";
import { X } from "lucide-react-native";
import { View, Pressable } from "@/tw";
import NearbyProRow from "./nearby-pro-row";
import type { NearbyProfessional } from "./nearby.types";

interface NearbyPreviewCardProps {
  item: NearbyProfessional;
  onOpen: (uuid: string) => void;
  onClose: () => void;
}

/** Tarjeta flotante sobre el mapa con el pin elegido; tocarla abre el perfil. */
const NearbyPreviewCard: React.FC<NearbyPreviewCardProps> = ({ item, onOpen, onClose }) => (
  <View
    className="absolute bottom-8 left-3 right-3"
    style={{ elevation: 6, shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } }}
  >
    <NearbyProRow item={item} isSelected onPress={onOpen} />
    <Pressable
      onPress={onClose}
      accessibilityRole="button"
      accessibilityLabel="Cerrar vista previa"
      hitSlop={10}
      className="absolute -right-1.5 -top-1.5 h-7 w-7 items-center justify-center rounded-full bg-ink"
    >
      <X color="#ffffff" size={14} />
    </Pressable>
  </View>
);

export default NearbyPreviewCard;
