import React from "react";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";

interface Props {
  title: string;
  subtitle?: string;
}

/** Encabezado de sub-pantalla del perfil: botón atrás + título. */
const SectionHeader: React.FC<Props> = ({ title, subtitle }) => {
  const router = useRouter();
  return (
    <View className="gap-3">
      <Pressable
        onPress={() => router.back()}
        className="h-10 w-10 items-center justify-center rounded-full bg-white active:opacity-70"
      >
        <ArrowLeft color="#1e1b2e" size={20} />
      </Pressable>
      <View>
        <Text className="font-display text-3xl text-ink">{title}</Text>
        {subtitle ? (
          <Text className="mt-1 font-sans text-base text-ink/70">{subtitle}</Text>
        ) : null}
      </View>
    </View>
  );
};

export default SectionHeader;
