import React from "react";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  Pencil,
  ChevronRight,
  User as UserIcon,
  MapPin,
  Users,
  Bell,
  Heart,
  LifeBuoy,
  type LucideIcon,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { useAuth } from "@/context/auth";
import { getInitials } from "@/utils/utils";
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

/** Perfil del cliente: header con avatar + menú "Resumen de la cuenta". */
const ClientProfileMenu: React.FC = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const accountItems: MenuItem[] = [
    {
      icon: UserIcon,
      label: "Mi perfil",
      onPress: () => router.push("/client/profile/info"),
    },
    {
      icon: MapPin,
      label: "Mis direcciones",
      onPress: () => router.push("/client/profile/addresses"),
    },
    {
      icon: Heart,
      label: "Mis favoritos",
      onPress: () => router.push("/client/profile/favorites"),
    },
    {
      icon: Users,
      label: "Siguiendo",
      onPress: () => router.push("/client/profile/following"),
    },
    {
      icon: Bell,
      label: "Notificaciones",
      onPress: () => router.push("/client/profile/notification-settings"),
    },
    {
      icon: LifeBuoy,
      label: "Soporte",
      onPress: () => router.push("/client/profile/support"),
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
                onPress={() => router.push("/client/profile/info")}
                className="absolute -bottom-1 -right-1 h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-coral active:opacity-80"
              >
                <Pencil color="#1e1b2e" size={15} />
              </Pressable>
            </View>
            <Text className="mt-3 font-display text-xl text-white">
              {user?.firstname} {user?.lastname}
            </Text>
            {user?.phone || user?.email ? (
              <Text className="mt-0.5 font-sans text-sm text-white/60">
                {user?.phone || user?.email}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Panel del menú */}
        <View className="-mt-9 flex-1 rounded-t-[2.5rem] bg-cloud px-5 pt-7">
          <Section title="Cuenta" items={accountItems} />
        </View>
      </ScrollView>
    </View>
  );
};

export default ClientProfileMenu;
