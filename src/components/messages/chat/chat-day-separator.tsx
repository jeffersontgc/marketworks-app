import React from "react";
import { View, Text } from "@/tw";

/** Separador de día entre mensajes ("Hoy", "Ayer", "martes", "5 jul"). */
const ChatDaySeparator: React.FC<{ label: string }> = ({ label }) => (
  <View className="my-1 items-center" accessibilityRole="header">
    <View className="rounded-full bg-ink/5 px-3 py-1">
      <Text className="font-sans-medium text-[11px] capitalize text-ink/55">{label}</Text>
    </View>
  </View>
);

export default ChatDaySeparator;
