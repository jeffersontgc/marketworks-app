import React from "react";
import { MessageCircle } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";

/**
 * Barra fija abajo mientras la reserva está activa: el chat siempre a mano.
 * Va sobre la barra de pestañas, que ya cubre el área segura inferior.
 */
const BookingChatBar: React.FC<{ onOpenChat: () => void }> = ({ onOpenChat }) => (
  <View className="border-t border-ink/[0.06] bg-white px-4 py-3">
    <Pressable
      onPress={onOpenChat}
      accessibilityRole="button"
      className="min-h-[50px] flex-row items-center justify-center gap-2 rounded-2xl bg-ink active:opacity-90"
    >
      <MessageCircle color="#ff6a4c" size={18} />
      <Text className="font-sans-bold text-[15px] text-white">Abrir chat</Text>
    </Pressable>
  </View>
);

export default BookingChatBar;
