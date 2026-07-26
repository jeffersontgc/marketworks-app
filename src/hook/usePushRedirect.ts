import React from "react";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useAuth } from "@/context/auth";
import { UserRole } from "@/graphql/enums";

/** Evita manejar dos veces la misma respuesta (remounts / ambos layouts). */
let lastHandledId: string | null = null;

/**
 * Destino según el tipo de push (mismo mapeo que la campana in-app):
 * reserva → detalle, mensaje/oferta → chat, promo/servicio nuevo → servicio,
 * reseña → reserva (pro). Sin destino conocido, no navega.
 */
const hrefFor = (
  base: "/client" | "/professional",
  data: Record<string, unknown> | undefined,
): string | null => {
  const type = data?.type;
  const uuid = (data?.redirectUuid ?? data?.serviceUuid) as string | undefined;
  switch (type) {
    case "BOOKING":
      return uuid ? `${base}/bookings/${uuid}` : null;
    case "MESSAGE":
      return uuid ? `${base}/messages/${uuid}` : null;
    case "REVIEW":
      return base === "/professional" && uuid ? `${base}/bookings/${uuid}` : null;
    case "PROMO":
    case "SERVICE_NEW":
      return base === "/client" && uuid ? `${base}/explore/${uuid}` : null;
    default:
      return null;
  }
};

/**
 * Al tocar una notificación push navega a su destino. Cubre los dos casos:
 * app abierta/en background (listener) y arranque en frío (última respuesta).
 * Best effort: en un dev-client sin el módulo nativo falla en silencio.
 */
export const usePushRedirect = () => {
  const router = useRouter();
  const { user } = useAuth();
  const role = user?.role?.value;

  React.useEffect(() => {
    if (!user?.uuid) return;
    const base: "/client" | "/professional" =
      role === UserRole.Professional ? "/professional" : "/client";

    const handle = (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      const id = response.notification.request.identifier;
      if (lastHandledId === id) return;
      lastHandledId = id;
      const data = response.notification.request.content.data as
        | Record<string, unknown>
        | undefined;
      const href = hrefFor(base, data);
      if (href) router.push(href as never);
    };

    let mounted = true;
    try {
      // Arranque en frío: la app se abrió tocando una notificación.
      Notifications.getLastNotificationResponseAsync()
        .then((r) => {
          if (mounted) handle(r);
        })
        .catch(() => undefined);

      // App abierta o en background: tap sobre la notificación.
      const sub = Notifications.addNotificationResponseReceivedListener(handle);
      return () => {
        mounted = false;
        sub.remove();
      };
    } catch {
      // Dev-client viejo sin expo-notifications nativo.
      return () => {
        mounted = false;
      };
    }
  }, [user?.uuid, role, router]);
};
