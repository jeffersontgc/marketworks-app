import React from "react";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  Pencil,
  ChevronRight,
  User as UserIcon,
  MapPin,
  FileText,
  ShieldCheck,
  Crown,
  LogOut,
  type LucideIcon,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { useAuth } from "@/context/auth";
import { useProfessional } from "@/context/professional";
import { getInitials } from "@/utils/utils";
import Check from "@/components/ui/check";
import CircuitPattern from "@/components/profile/circuit-pattern";

interface MenuItem {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}

/** Perfil del profesional: header con avatar + menú "Resumen de la cuenta". */
const ProfileMenu: React.FC = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const { hasActiveSubscription } = useProfessional();

  const items: MenuItem[] = [
    {
      icon: UserIcon,
      label: "Mi perfil",
      onPress: () => router.push("/professional/profile/info"),
    },
    {
      icon: MapPin,
      label: "Cobertura",
      onPress: () => router.push("/professional/profile/coverage"),
    },
    {
      icon: FileText,
      label: "Documentos",
      onPress: () => router.push("/professional/profile/documents"),
    },
    {
      icon: ShieldCheck,
      label: "Verificación",
      onPress: () => router.push("/professional/profile/verification"),
    },
    {
      icon: Crown,
      label: hasActiveSubscription ? "Mi plan Pro" : "Mejorar a Pro",
      onPress: () => router.push("/professional/subscription"),
    },
  ];

  return (
    <View className="flex-1 bg-cloud" style={{ flex: 1 }}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Header oscuro */}
        <View
          className="overflow-hidden bg-ink"
          style={{ paddingTop: insets.top + 6, paddingBottom: 56 }}
        >
          <CircuitPattern />
          <Text className="px-5 font-display text-2xl text-white">Perfil</Text>

          <View className="mt-1 items-center">
            <View className="relative">
              <View className="h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white/15 bg-ink-2">
                {user?.pictureProfile ? (
                  <Image
                    source={user.pictureProfile}
                    style={{ width: 96, height: 96 }}
                  />
                ) : (
                  <Text className="font-display text-2xl text-white">
                    {getInitials(user?.firstname, user?.lastname)}
                  </Text>
                )}
              </View>
              <Pressable
                onPress={() => router.push("/professional/profile/info")}
                className="absolute -bottom-1 -right-1 h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-coral active:opacity-80"
              >
                <Pencil color="#1e1b2e" size={15} />
              </Pressable>
            </View>
            <View className="mt-3 flex-row items-center gap-1.5">
              <Text className="font-display text-xl text-white">
                {user?.firstname} {user?.lastname}
              </Text>
              <Check verified={!!user?.isVerified} size="sm" />
            </View>
            {user?.phone ? (
              <Text className="mt-0.5 font-sans text-sm text-white/60">
                {user.phone}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Panel del menú */}
        <View className="-mt-9 flex-1 rounded-t-[2.5rem] bg-cloud px-5 pt-6">
          <Text className="mb-3 font-sans-bold text-sm uppercase tracking-wide text-ink/45">
            Resumen de la cuenta
          </Text>
          <View className="gap-2">
            {items.map((it) => {
              const Icon = it.icon;
              return (
                <Pressable
                  key={it.label}
                  onPress={it.onPress}
                  className="flex-row items-center gap-3 rounded-2xl bg-white p-4 active:opacity-80"
                >
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-coral/15">
                    <Icon color="#ff6a4c" size={20} />
                  </View>
                  <Text className="flex-1 font-sans-medium text-base text-ink">
                    {it.label}
                  </Text>
                  <ChevronRight color="#1e1b2e66" size={20} />
                </Pressable>
              );
            })}

            <Pressable
              onPress={signOut}
              className="mt-2 flex-row items-center gap-3 rounded-2xl bg-white p-4 active:opacity-80"
            >
              <View
                className="h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: "rgba(220,38,38,0.10)" }}
              >
                <LogOut color="#dc2626" size={20} />
              </View>
              <Text className="flex-1 font-sans-medium text-base text-destructive">
                Cerrar sesión
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default ProfileMenu;
