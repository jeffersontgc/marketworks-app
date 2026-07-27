import React from "react";
import { ShieldCheck } from "lucide-react-native";
import { View, Text } from "@/tw";

/** Banner promocional de Explorar (marca, estático). */
const ExploreBanner: React.FC = () => (
  <View className="overflow-hidden rounded-3xl bg-coral p-5">
    <View className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/15" />
    <View className="h-10 w-10 items-center justify-center rounded-2xl bg-white/20">
      <ShieldCheck color="#ffffff" size={22} />
    </View>
    <Text className="mt-3 font-display text-xl leading-tight text-white">
      Profesionales verificados cerca de usted
    </Text>
    <Text className="mt-1 font-sans text-sm text-white/85">
      Contrate con confianza, negocie por chat y sin comisiones.
    </Text>
  </View>
);

export default ExploreBanner;
