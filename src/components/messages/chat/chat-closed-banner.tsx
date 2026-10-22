import React from "react";
import { Lock } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { BookingStatus } from "@/graphql/enums";

interface Props {
  bookingStatus?: BookingStatus | null;
  onOpenBooking?: () => void;
}

const getClosedReason = (status?: BookingStatus | null): string => {
  if (status === BookingStatus.Completed) return "El trabajo finalizó.";
  if (status === BookingStatus.Cancelled) return "La reserva fue cancelada.";
  return "Esta conversación ya no admite mensajes.";
};

/** Reemplaza al composer cuando el chat está cerrado (antes se podía escribir y fallaba). */
const ChatClosedBanner: React.FC<Props> = ({ bookingStatus, onOpenBooking }) => (
  <View className="flex-row items-center gap-3 border-t border-ink/10 bg-white px-4 py-3">
    <View className="h-9 w-9 items-center justify-center rounded-full bg-mist">
      <Lock color="#1e1b2e80" size={16} />
    </View>
    <View className="flex-1">
      <Text className="font-sans-bold text-sm text-ink">Chat cerrado</Text>
      <Text className="font-sans text-xs text-ink/60">
        {getClosedReason(bookingStatus)} El historial queda guardado.
      </Text>
    </View>
    {onOpenBooking ? (
      <Pressable
        onPress={onOpenBooking}
        accessibilityRole="button"
        accessibilityLabel="Ver reserva"
        className="min-h-[44px] justify-center rounded-full border border-ink/15 px-4 active:opacity-80"
      >
        <Text className="font-sans-medium text-sm text-ink">Ver reserva</Text>
      </Pressable>
    ) : null}
  </View>
);

export default ChatClosedBanner;
