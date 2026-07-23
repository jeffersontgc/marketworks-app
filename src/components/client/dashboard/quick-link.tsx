import React from "react";
import type { LucideIcon } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";

interface Props {
  icon: LucideIcon;
  label: string;
  desc: string;
  badge?: number;
  onPress: () => void;
}

/** Acceso rápido (card con ícono + badge opcional) del panel del cliente. */
const QuickLink: React.FC<Props> = ({ icon: Icon, label, desc, badge, onPress }) => (
  <Pressable
    onPress={onPress}
    className="relative flex-1 gap-3 rounded-3xl border border-ink/10 bg-white p-5 active:opacity-90"
  >
    <View className="h-10 w-10 items-center justify-center rounded-xl bg-mist">
      <Icon color="#1e1b2e" size={20} />
    </View>
    <View>
      <Text className="font-sans font-bold text-ink">{label}</Text>
      <Text className="mt-0.5 font-sans text-xs text-ink/55">{desc}</Text>
    </View>
    {badge && badge > 0 ? (
      <View className="absolute right-4 top-4 h-6 min-w-6 items-center justify-center rounded-full bg-coral px-1.5">
        <Text className="font-sans text-xs font-bold text-white">
          {badge > 9 ? "9+" : badge}
        </Text>
      </View>
    ) : null}
  </Pressable>
);

export default QuickLink;
