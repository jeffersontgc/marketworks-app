import React from "react";
import type { LucideIcon } from "lucide-react-native";
import { View, Text } from "@/tw";

interface Props {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}

/** Sección de formulario: card con encabezado (ícono coral + título) + campos. */
const FormSection: React.FC<Props> = ({ icon: Icon, title, children }) => (
  <View className="gap-4 rounded-3xl border border-ink/10 bg-white p-5">
    <View className="flex-row items-center gap-2.5">
      <View className="h-9 w-9 items-center justify-center rounded-xl bg-coral/15">
        <Icon color="#ff6a4c" size={18} />
      </View>
      <Text className="font-display text-lg text-ink">{title}</Text>
    </View>
    {children}
  </View>
);

export default FormSection;
