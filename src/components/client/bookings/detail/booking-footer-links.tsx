import React from "react";
import { CircleX, Flag } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";

interface BookingFooterLinksProps {
  /** Solo mientras se puede cancelar. */
  onCancel?: () => void;
  onReport: () => void;
}

/** Acciones delicadas al final, como enlaces: no compiten con la acción principal. */
const BookingFooterLinks: React.FC<BookingFooterLinksProps> = ({ onCancel, onReport }) => (
  <View className="flex-row items-center justify-between">
    {onCancel ? (
      <Pressable
        onPress={onCancel}
        accessibilityRole="button"
        className="min-h-[44px] flex-row items-center gap-1.5 active:opacity-70"
      >
        <CircleX color="#dc2626" size={16} />
        <Text className="font-sans-bold text-sm text-destructive">Cancelar reserva</Text>
      </Pressable>
    ) : (
      <View />
    )}
    <Pressable
      onPress={onReport}
      accessibilityRole="button"
      accessibilityLabel="Reportar al profesional"
      className="min-h-[44px] flex-row items-center gap-1.5 active:opacity-70"
    >
      <Flag color="#1e1b2e9e" size={15} />
      <Text className="font-sans-medium text-[13.5px] text-ink/60">Reportar</Text>
    </Pressable>
  </View>
);

export default BookingFooterLinks;
