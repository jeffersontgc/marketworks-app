import React from "react";
import type { LucideIcon } from "lucide-react-native";
import { View, Text } from "@/tw";

interface Props {
  icon: LucideIcon;
  label: string;
  value: string;
  dark?: boolean;
}

/** Tarjeta de KPI del panel del cliente. */
const StatCard: React.FC<Props> = ({ icon: Icon, label, value, dark }) => (
  <View
    className={`flex-1 rounded-3xl border p-4 ${
      dark ? "border-ink bg-ink" : "border-ink/10 bg-white"
    }`}
  >
    <View
      className={`h-9 w-9 items-center justify-center rounded-xl ${
        dark ? "bg-coral" : "bg-mist"
      }`}
    >
      <Icon color={dark ? "#ffffff" : "#1e1b2e"} size={18} />
    </View>
    <Text
      className={`mt-3 font-display text-2xl ${dark ? "text-white" : "text-ink"}`}
    >
      {value}
    </Text>
    <Text className={`mt-1 text-xs ${dark ? "text-white/60" : "text-ink/55"}`}>
      {label}
    </Text>
  </View>
);

export default StatCard;
