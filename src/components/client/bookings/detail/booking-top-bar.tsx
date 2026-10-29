import React from "react";
import { ArrowLeft } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";

/** Encabezado: volver + título centrado (sin foto grande: la primera pantalla es información). */
const BookingTopBar: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <View className="flex-row items-center gap-2.5 px-4 pb-2.5 pt-1">
    <Pressable
      onPress={onBack}
      accessibilityRole="button"
      accessibilityLabel="Volver"
      className="h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white active:opacity-80"
    >
      <ArrowLeft color="#1e1b2e" size={20} />
    </Pressable>
    <Text className="flex-1 text-center font-sans-bold text-[15px] text-ink">Detalle de reserva</Text>
    {/* Contrapeso del botón de volver para que el título quede centrado. */}
    <View className="h-11 w-11" />
  </View>
);

export default BookingTopBar;
