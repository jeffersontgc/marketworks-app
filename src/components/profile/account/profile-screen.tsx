import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import { ArrowLeft, LogOut } from "lucide-react-native";
import { ScrollView, View, Text, Pressable } from "@/tw";
import { useAuth } from "@/context/auth";
import ProfileHero from "./profile-hero";
import ProfileCompletionCard from "./profile-completion-card";
import ProfileMenuGroup from "./profile-menu-group";
import type { ProfileScreenData } from "./profile.types";

const APP_VERSION = Constants.expoConfig?.version ?? "";

interface ProfileScreenProps {
  data: ProfileScreenData;
  onBack: () => void;
}

/**
 * Perfil (cliente y profesional): título, tarjeta oscura con quién es y sus
 * números, lo que falta para completarlo, opciones con detalle real y, al
 * final, cerrar sesión. Cada rol solo cambia los datos (`data`).
 */
const ProfileScreen: React.FC<ProfileScreenProps> = ({ data, onBack }) => {
  const { signOut } = useAuth();
  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-4 pb-6 pt-1.5"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-2.5">
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            className="h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white active:opacity-80"
          >
            <ArrowLeft color="#1e1b2e" size={20} />
          </Pressable>
          <Text className="font-display text-[28px] text-ink">Perfil</Text>
        </View>
        <Text className="mb-3.5 font-sans text-sm text-ink/60">{data.subtitle}</Text>

        <ProfileHero
          identity={data.identity}
          chips={data.chips}
          stats={data.stats}
          onEditProfile={data.onEditProfile}
        />
        <View className="mt-3">
          <ProfileCompletionCard title={data.completionTitle} steps={data.completionSteps} />
        </View>
        {data.groups.map((group) => (
          <ProfileMenuGroup key={group.key} group={group} />
        ))}

        <View className="mx-1 mt-[18px] flex-row items-center justify-between">
          <Pressable
            onPress={() => void signOut()}
            accessibilityRole="button"
            className="min-h-[44px] flex-row items-center gap-1.5 active:opacity-70"
          >
            <LogOut color="#dc2626" size={17} />
            <Text className="font-sans-bold text-sm text-destructive">Cerrar sesión</Text>
          </Pressable>
          {APP_VERSION ? (
            <Text className="font-sans text-xs text-ink/45">{`MarketWorks ${APP_VERSION}`}</Text>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;
