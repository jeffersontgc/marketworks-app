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
  Eye,
  Users,
  Bell,
  LifeBuoy,
  type LucideIcon,
} from "lucide-react-native";
import { useQuery } from "@apollo/client";
import { ScrollView, View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { useAuth } from "@/context/auth";
import { useProfessional } from "@/context/professional";
import { getInitials } from "@/utils/utils";
import { MY_FOLLOWERS_COUNT } from "@/utils/querys";
import Check from "@/components/ui/check";
import CircuitPattern from "@/components/profile/circuit-pattern";

interface MenuItem {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}

/** Fila de menú dentro de un grupo (con divisor salvo la última). */
const Row: React.FC<{ item: MenuItem; last: boolean }> = ({ item, last }) => {
  const Icon = item.icon;
  return (
    <Pressable
      onPress={item.onPress}
      className={`flex-row items-center gap-3 px-4 py-3.5 active:bg-mist ${
        last ? "" : "border-b border-ink/5"
      }`}
    >
      <View className="h-10 w-10 items-center justify-center rounded-full bg-coral/15">
        <Icon color="#ff6a4c" size={20} />
      </View>
      <Text className="flex-1 font-sans-medium text-base text-ink">
        {item.label}
      </Text>
      <ChevronRight color="#1e1b2e59" size={20} />
    </Pressable>
  );
};

/** Sección con título y una tarjeta agrupada de filas. */
const Section: React.FC<{ title: string; items: MenuItem[] }> = ({
  title,
  items,
}) => (
  <View className="mb-6">
    <Text className="mb-2 ml-1 font-sans-bold text-xs uppercase tracking-wide text-ink/45">
      {title}
    </Text>
    <View className="overflow-hidden rounded-3xl bg-white">
      {items.map((it, i) => (
        <Row key={it.label} item={it} last={i === items.length - 1} />
      ))}
    </View>
  </View>
);

/** Perfil del profesional: header con avatar + menú "Resumen de la cuenta". */
const ProfileMenu: React.FC = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { hasActiveSubscription } = useProfessional();

  // Contador de seguidores (disponible en todos los planes).
  const { data: followersData } = useQuery(MY_FOLLOWERS_COUNT, {
    variables: { uuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const followersCount: number = followersData?.user?.followersCount ?? 0;

  const accountItems: MenuItem[] = [
    {
      icon: UserIcon,
      label: "Mi perfil",
      onPress: () => router.push("/professional/profile/info"),
    },
    {
      icon: Bell,
      label: "Notificaciones",
      onPress: () => router.push("/professional/profile/notification-settings"),
    },
    {
      icon: LifeBuoy,
      label: "Soporte",
      onPress: () => router.push("/professional/profile/support"),
    },
  ];

  const businessItems: MenuItem[] = [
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
    // Visitas y Seguidores: solo para plan Pro.
    ...(hasActiveSubscription
      ? [
          {
            icon: Eye,
            label: "Visitas",
            onPress: () => router.push("/professional/viewers"),
          },
          {
            icon: Users,
            label: "Seguidores",
            onPress: () => router.push("/professional/followers"),
          },
        ]
      : []),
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
            {/* Chip de plan */}
            <View
              className={`mt-2 flex-row items-center gap-1 rounded-full px-3 py-1 ${
                hasActiveSubscription ? "bg-coral" : "bg-white/10"
              }`}
            >
              {hasActiveSubscription ? (
                <Crown color="#1e1b2e" size={12} />
              ) : null}
              <Text
                className={`font-sans-bold text-[11px] uppercase tracking-wide ${
                  hasActiveSubscription ? "text-ink" : "text-white/70"
                }`}
              >
                {hasActiveSubscription ? "Plan Pro" : "Plan Free"}
              </Text>
            </View>
            {/* Contador de seguidores (todos los planes) */}
            <View className="mt-2 flex-row items-center gap-1">
              <Users color="#ffffff99" size={13} />
              <Text className="font-sans text-sm text-white/60">
                {followersCount}{" "}
                {followersCount === 1 ? "seguidor" : "seguidores"}
              </Text>
            </View>
          </View>
        </View>

        {/* Panel del menú */}
        <View className="-mt-9 flex-1 rounded-t-[2.5rem] bg-cloud px-5 pt-7">
          {/* CTA de plan (acción destacada) */}
          <Pressable
            onPress={() => router.push("/professional/subscription")}
            className="mb-6 flex-row items-center gap-3 rounded-3xl bg-ink p-4 active:opacity-90"
          >
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-coral">
              <Crown color="#1e1b2e" size={24} />
            </View>
            <View className="flex-1">
              <Text className="font-display text-lg text-white">
                {hasActiveSubscription ? "Mi plan Pro" : "Mejorá a Pro"}
              </Text>
              <Text className="mt-0.5 font-sans text-xs text-white/65">
                {hasActiveSubscription
                  ? "Gestioná tu suscripción"
                  : "Aparecé primero y desbloqueá tus estadísticas"}
              </Text>
            </View>
            <ChevronRight color="#ffffff99" size={20} />
          </Pressable>

          <Section title="Cuenta" items={accountItems} />
          <Section title="Tu negocio" items={businessItems} />
        </View>
      </ScrollView>
    </View>
  );
};

export default ProfileMenu;
