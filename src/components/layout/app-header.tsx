import React from "react";
import { Modal as RNModal } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Bell,
  MessageSquare,
  User as UserIcon,
  LogOut,
} from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { useAuth } from "@/context/auth";
import { useGlobal } from "@/context/global";
import { getInitials } from "@/utils/utils";

interface Props {
  /** Prefijo de rutas del rol activo. */
  basePath: "/professional" | "/client";
}

/** Botón de ícono del header con badge opcional de conteo. */
const IconButton: React.FC<{
  onPress: () => void;
  badge?: number;
  children: React.ReactNode;
}> = ({ onPress, badge, children }) => (
  <Pressable
    onPress={onPress}
    className="h-11 w-11 items-center justify-center rounded-full active:bg-cloud"
  >
    {children}
    {badge && badge > 0 ? (
      <View className="absolute right-1 top-1 h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-cloud bg-coral px-[3px]">
        <Text
          className="font-sans-bold text-[10px] text-white"
          style={{ lineHeight: 12, includeFontPadding: false, textAlignVertical: "center" }}
        >
          {badge > 9 ? "9+" : badge}
        </Text>
      </View>
    ) : null}
  </Pressable>
);

/**
 * Header de la app (profesional y cliente): marca a la izquierda; a la derecha
 * mensajes, notificaciones y avatar. El avatar despliega un menú con Perfil y
 * Cerrar sesión. Se renderiza en las pantallas raíz de cada tab.
 */
const AppHeader: React.FC<Props> = ({ basePath }) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const { unreadNotifications, unreadMessages } = useGlobal();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const go = (path: string) => {
    setMenuOpen(false);
    router.push(path as never);
  };

  const avatar = user?.pictureProfile ? (
    <Image source={user.pictureProfile} style={{ width: 40, height: 40 }} />
  ) : (
    <Text className="font-display text-sm text-white">
      {getInitials(user?.firstname, user?.lastname)}
    </Text>
  );

  return (
    <View className="flex-row items-center justify-between px-5 py-3">
      <Text className="font-display text-2xl text-ink">
        Market<Text className="text-coral">Works</Text>
      </Text>

      <View className="flex-row items-center gap-0.5">
        <IconButton onPress={() => go(`${basePath}/messages`)} badge={unreadMessages}>
          <MessageSquare color="#1e1b2e" size={22} />
        </IconButton>
        <IconButton
          onPress={() => go(`${basePath}/notifications`)}
          badge={unreadNotifications}
        >
          <Bell color="#1e1b2e" size={22} />
        </IconButton>
        <Pressable
          onPress={() => setMenuOpen(true)}
          className="ml-1 h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-ink active:opacity-80"
        >
          {avatar}
        </Pressable>
      </View>

      {/* Menú del avatar */}
      <RNModal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
        statusBarTranslucent
      >
        <Pressable className="flex-1" onPress={() => setMenuOpen(false)}>
          <View
            style={{ top: insets.top + 56, right: 16 }}
            className="absolute w-72 rounded-2xl border border-ink/10 bg-white p-2"
          >
            <View className="flex-row items-center gap-3 border-b border-ink/10 p-3">
              <View className="h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-ink">
                {avatar}
              </View>
              <View className="flex-1">
                <Text className="font-sans-bold text-sm text-ink" numberOfLines={1}>
                  {user?.firstname} {user?.lastname}
                </Text>
                <Text className="font-sans text-xs text-ink/55" numberOfLines={1}>
                  {user?.email}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => go(`${basePath}/profile`)}
              className="mt-1 flex-row items-center gap-3 rounded-xl px-3 py-3 active:bg-cloud"
            >
              <UserIcon color="#1e1b2e" size={18} />
              <Text className="font-sans-medium text-sm text-ink">Mi perfil</Text>
            </Pressable>
            <Pressable
              onPress={async () => {
                setMenuOpen(false);
                await signOut();
              }}
              className="flex-row items-center gap-3 rounded-xl px-3 py-3 active:bg-destructive/10"
            >
              <LogOut color="#dc2626" size={18} />
              <Text className="font-sans-medium text-sm text-destructive">
                Cerrar sesión
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </RNModal>
    </View>
  );
};

export default AppHeader;
