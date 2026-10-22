import React from "react";
import { createChatSocket } from "@/lib/chat-socket";
import { CONVERSATIONS_REFRESH_DEBOUNCE_MS } from "@/utils/data";

/**
 * Recarga la lista de chats cuando el servidor avisa actividad en cualquiera
 * de ellos (sala personal `conversation_activity`) o al reconectar, en vez de
 * consultar cada 15 s aunque no haya pasado nada. Una ráfaga = una recarga.
 */
export const useConversationsLiveRefresh = (
  userUuid: string | undefined,
  onRefresh: () => void,
) => {
  const onRefreshRef = React.useRef<() => void>(onRefresh);

  // El callback puede cambiar en cada render; el socket siempre usa el último.
  React.useEffect(() => {
    onRefreshRef.current = onRefresh;
  });

  React.useEffect(() => {
    if (!userUuid) return;
    let refreshTimer: ReturnType<typeof setTimeout> | null = null;
    let hasConnectedBefore = false;
    const socket = createChatSocket();

    const scheduleRefresh = () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => onRefreshRef.current(), CONVERSATIONS_REFRESH_DEBOUNCE_MS);
    };

    socket.on("conversation_activity", scheduleRefresh);
    // Mientras estuvo desconectado pudieron llegar mensajes.
    socket.on("connect", () => {
      if (hasConnectedBefore) scheduleRefresh();
      hasConnectedBefore = true;
    });
    // Token vencido: la recarga lo detecta y la app cierra la sesión.
    socket.on("session_expired", scheduleRefresh);

    return () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      socket.disconnect();
    };
  }, [userUuid]);
};
