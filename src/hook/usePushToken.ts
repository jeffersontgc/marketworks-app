import React from "react";
import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { REGISTER_PUSH_TOKEN } from "@/utils/querys";

// Cómo mostrar notificaciones con el app en primer plano (banner + lista).
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
} catch {
  // Dev-client viejo sin el módulo nativo: se ignora.
}

/**
 * Registra el token de Expo Push del dispositivo en el backend (una vez por
 * sesión). Es "best effort": si el usuario no da permiso, el dispositivo no
 * soporta push o el dev-client no incluye el módulo nativo, falla en silencio.
 */
export const usePushToken = () => {
  const { user } = useAuth();
  const [registerPushToken] = useMutation(REGISTER_PUSH_TOKEN);
  const firedRef = React.useRef(false);

  React.useEffect(() => {
    if (firedRef.current || !user?.uuid) return;
    firedRef.current = true;

    (async () => {
      try {
        if (!Device.isDevice) return; // emuladores no reciben push

        const { status } = await Notifications.getPermissionsAsync();
        let granted = status === "granted";
        if (!granted) {
          const req = await Notifications.requestPermissionsAsync();
          granted = req.status === "granted";
        }
        if (!granted) return;

        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync("default", {
            name: "General",
            importance: Notifications.AndroidImportance.DEFAULT,
          });
        }

        const projectId =
          Constants.expoConfig?.extra?.eas?.projectId ??
          (Constants as any).easConfig?.projectId;
        const token = (
          await Notifications.getExpoPushTokenAsync(
            projectId ? { projectId } : undefined,
          )
        ).data;
        if (token) {
          await registerPushToken({ variables: { token } });
        }
      } catch {
        // Silencioso: push es opcional (p. ej. dev-client sin el módulo nativo).
      }
    })();
  }, [user?.uuid, registerPushToken]);
};
