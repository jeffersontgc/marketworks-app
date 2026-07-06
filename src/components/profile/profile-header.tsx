import React from "react";
import { ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { View, Text, Pressable } from "@/tw";
import { PROFILE_TABS, type ProfileTabKey } from "@/utils/data";

interface Props {
  active: ProfileTabKey;
}

/**
 * Encabezado + sub-navegación del perfil (port de `professional/profile/layout.tsx`).
 * Título "Mi perfil" con las pestañas Información / Cobertura / Documentos /
 * Verificación. La pestaña activa lleva un subrayado coral.
 */
const ProfileHeader: React.FC<Props> = ({ active }) => {
  const router = useRouter();

  return (
    <View className="gap-4">
      <View>
        <Text className="font-display text-3xl text-ink">Mi perfil</Text>
        <Text className="mt-1 font-sans text-base text-ink/70">
          Gestioná tu información, tus documentos y tu verificación.
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 4 }}
      >
        {PROFILE_TABS.map((tab) => {
          const isActive = tab.key === active;
          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                if (!isActive) router.replace(tab.route as never);
              }}
              className="relative px-4 py-3 active:opacity-70"
            >
              <Text
                className={`font-sans text-sm font-medium ${
                  isActive ? "text-ink" : "text-ink/55"
                }`}
              >
                {tab.label}
              </Text>
              {isActive ? (
                <View className="absolute inset-x-2 bottom-0 h-1 rounded-full bg-coral" />
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default ProfileHeader;
