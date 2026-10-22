import React from "react";
import { ActivityIndicator } from "react-native";
import { Check as CheckIcon, LocateFixed, MapPin } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import Modal from "@/components/ui/modal";
import type { ExploreOrigin, SavedAddress } from "./nearby.types";

interface OriginPickerProps {
  open: boolean;
  origin: ExploreOrigin;
  addresses: SavedAddress[];
  isLocating: boolean;
  onClose: () => void;
  onUseCurrentLocation: () => void;
  onChooseAddress: (address: SavedAddress) => void;
}

interface OriginOptionProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string | null;
  isSelected: boolean;
  onPress: () => void;
}

const OriginOption: React.FC<OriginOptionProps> = ({ icon, title, subtitle, isSelected, onPress }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="radio"
    accessibilityState={{ checked: isSelected }}
    className={`min-h-[56px] flex-row items-center gap-3 rounded-2xl border px-4 py-2.5 active:opacity-80 ${
      isSelected ? "border-ink bg-white" : "border-ink/10 bg-white"
    }`}
  >
    <View className="h-9 w-9 items-center justify-center rounded-xl bg-cloud">{icon}</View>
    <View className="min-w-0 flex-1">
      <Text className="font-sans-bold text-sm text-ink" numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? (
        <Text className="font-sans text-xs text-ink/55" numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
    {isSelected ? <CheckIcon color="#ff6a4c" size={18} /> : null}
  </Pressable>
);

/** ¿Desde dónde buscar? Ubicación actual o una de sus direcciones guardadas. */
const OriginPicker: React.FC<OriginPickerProps> = ({
  open,
  origin,
  addresses,
  isLocating,
  onClose,
  onUseCurrentLocation,
  onChooseAddress,
}) => {
  const locatedAddresses = addresses.filter(
    (address) => address.latitude != null && address.longitude != null,
  );

  return (
    <Modal open={open} onClose={onClose} title="¿Desde dónde buscamos?">
      <View className="gap-2">
        <OriginOption
          icon={isLocating ? <ActivityIndicator size="small" color="#1e1b2e" /> : <LocateFixed color="#1e1b2e" size={18} />}
          title="Usar mi ubicación actual"
          subtitle="Requiere permiso de ubicación"
          isSelected={origin.source === "gps"}
          onPress={onUseCurrentLocation}
        />
        {locatedAddresses.map((address) => (
          <OriginOption
            key={address.uuid}
            icon={<MapPin color="#ff6a4c" size={18} />}
            title={address.label || "Dirección guardada"}
            subtitle={address.reference}
            isSelected={
              origin.source === "address" &&
              origin.latitude === Number(address.latitude) &&
              origin.longitude === Number(address.longitude)
            }
            onPress={() => {
              onChooseAddress(address);
              onClose();
            }}
          />
        ))}
        {locatedAddresses.length === 0 ? (
          <Text className="mt-1 font-sans text-xs text-ink/55">
            Agregue una dirección en su perfil para buscar desde su casa o trabajo.
          </Text>
        ) : null}
      </View>
    </Modal>
  );
};

export default OriginPicker;
