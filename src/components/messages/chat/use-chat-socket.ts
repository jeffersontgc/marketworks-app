import React from "react";
import { io, type Socket } from "socket.io-client";
import { getToken } from "@/lib/auth-token";
import { API_URL } from "@/lib/config";
import { OfferStatus } from "@/graphql/enums";
import {
  CHAT_SEND_TIMEOUT_MS,
  CHAT_TYPING_IDLE_MS,
  CHAT_TYPING_THROTTLE_MS,
} from "@/utils/data";
import type { ChatMessage } from "./chat.types";

/** Si no llega un "escribiendo" nuevo en este tiempo, se oculta el indicador. */
const REMOTE_TYPING_TIMEOUT_MS = 5000;

export interface SendMessagePayload {
  messageType: string;
  content?: string;
  offerAmount?: number;
  files?: { url: string; type: string }[];
}

interface SendAck {
  status: "ok" | "error";
  uuid?: string;
  message?: string;
}

interface OffersUpdatedEvent {
  conversationUuid: string;
  offers: { uuid: string; offerStatus: OfferStatus }[];
}

export interface ChatSocketHandlers {
  /** Reconectó: hay que volver a pedir el hilo (pudieron perderse mensajes). */
  onResync: () => void;
  /** Llegó un mensaje de la otra parte (marcar leído). */
  onIncomingMessage: () => void;
  /** Se aceptó una oferta: cambió la reserva (precio, estado, PIN). */
  onOfferAccepted: () => void;
}

/**
 * Conexión socket.io del hilo: une a la sala, recibe mensajes / lecturas /
 * ofertas / "escribiendo" / cierre, y envía con ack (si falla, el llamador lo
 * sabe y puede reintentar; antes un mensaje sin conexión se perdía en silencio).
 */
export const useChatSocket = (
  conversationUuid: string | undefined,
  myUuid: string | undefined,
  handlers: ChatSocketHandlers,
) => {
  const [liveMessages, setLiveMessages] = React.useState<ChatMessage[]>([]);
  const [offerStatusByUuid, setOfferStatusByUuid] = React.useState<
    Record<string, OfferStatus>
  >({});
  const [readByOtherAt, setReadByOtherAt] = React.useState<string | null>(null);
  const [isOtherTyping, setIsOtherTyping] = React.useState<boolean>(false);
  const [isClosedLive, setIsClosedLive] = React.useState<boolean>(false);
  const [isConnected, setIsConnected] = React.useState<boolean>(false);

  const socketRef = React.useRef<Socket | null>(null);
  const handlersRef = React.useRef<ChatSocketHandlers>(handlers);
  const remoteTypingTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingSentAtRef = React.useRef<number>(0);
  const typingIdleTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Los handlers cambian en cada render; el socket siempre usa los últimos.
  React.useEffect(() => {
    handlersRef.current = handlers;
  });

  React.useEffect(() => {
    if (!conversationUuid || !myUuid) return;
    let socket: Socket | null = null;
    let isCancelled = false;
    let hasConnectedBefore = false;

    const clearRemoteTyping = () => {
      if (remoteTypingTimerRef.current) clearTimeout(remoteTypingTimerRef.current);
      setIsOtherTyping(false);
    };

    void (async () => {
      const token = await getToken();
      if (!token || isCancelled) return;
      socket = io(`${API_URL}/conversations`, { auth: { token }, transports: ["websocket"] });
      socketRef.current = socket;

      socket.on("connect", () => {
        setIsConnected(true);
        socket?.emit("join_conversation", { conversationUuid });
        socket?.emit("read_conversation", { conversationUuid });
        if (hasConnectedBefore) handlersRef.current.onResync();
        hasConnectedBefore = true;
      });
      socket.on("disconnect", () => setIsConnected(false));

      socket.on("new_message", (message: ChatMessage) => {
        setLiveMessages((previous) =>
          previous.some((item) => item.uuid === message.uuid) ? previous : [...previous, message],
        );
        if (message.sender?.uuid !== myUuid) {
          clearRemoteTyping();
          socket?.emit("read_conversation", { conversationUuid });
          handlersRef.current.onIncomingMessage();
        }
      });

      socket.on("messages_read", (payload: { readerUuid?: string; readAt?: string }) => {
        if (payload?.readerUuid && payload.readerUuid !== myUuid) {
          setReadByOtherAt(payload.readAt ?? new Date().toISOString());
        }
      });

      socket.on("offers_updated", (event: OffersUpdatedEvent) => {
        setOfferStatusByUuid((previous) => ({
          ...previous,
          ...Object.fromEntries(event.offers.map((offer) => [offer.uuid, offer.offerStatus])),
        }));
        if (event.offers.some((offer) => offer.offerStatus === OfferStatus.Accepted)) {
          handlersRef.current.onOfferAccepted();
        }
      });

      socket.on("typing", (payload: { userUuid?: string; isTyping?: boolean }) => {
        if (!payload?.userUuid || payload.userUuid === myUuid) return;
        if (remoteTypingTimerRef.current) clearTimeout(remoteTypingTimerRef.current);
        setIsOtherTyping(!!payload.isTyping);
        if (payload.isTyping) {
          remoteTypingTimerRef.current = setTimeout(
            () => setIsOtherTyping(false),
            REMOTE_TYPING_TIMEOUT_MS,
          );
        }
      });

      socket.on("conversation_updated", (payload: { isClosed?: boolean }) => {
        if (payload?.isClosed) setIsClosedLive(true);
      });
    })();

    return () => {
      isCancelled = true;
      if (remoteTypingTimerRef.current) clearTimeout(remoteTypingTimerRef.current);
      if (typingIdleTimerRef.current) clearTimeout(typingIdleTimerRef.current);
      socket?.emit("leave_conversation", { conversationUuid });
      socket?.disconnect();
      socketRef.current = null;
    };
  }, [conversationUuid, myUuid]);

  /** Envía y espera la confirmación del servidor; lanza si no se pudo. */
  const sendMessage = React.useCallback(
    async (payload: SendMessagePayload): Promise<string | undefined> => {
      const socket = socketRef.current;
      if (!socket?.connected || !conversationUuid) {
        throw new Error("Sin conexión. El mensaje no se envió.");
      }
      const ack: SendAck = await socket
        .timeout(CHAT_SEND_TIMEOUT_MS)
        .emitWithAck("send_message", { conversationUuid, ...payload });
      if (ack?.status !== "ok") throw new Error(ack?.message ?? "No se pudo enviar el mensaje.");
      return ack.uuid;
    },
    [conversationUuid],
  );

  /** Avisa "escribiendo" (con throttle) y "dejó de escribir" tras un rato sin teclear. */
  const notifyTyping = React.useCallback(() => {
    const socket = socketRef.current;
    if (!socket?.connected || !conversationUuid) return;
    const now = Date.now();
    if (now - lastTypingSentAtRef.current > CHAT_TYPING_THROTTLE_MS) {
      lastTypingSentAtRef.current = now;
      socket.emit("typing", { conversationUuid, isTyping: true });
    }
    if (typingIdleTimerRef.current) clearTimeout(typingIdleTimerRef.current);
    typingIdleTimerRef.current = setTimeout(() => {
      lastTypingSentAtRef.current = 0;
      socketRef.current?.emit("typing", { conversationUuid, isTyping: false });
    }, CHAT_TYPING_IDLE_MS);
  }, [conversationUuid]);

  /** Corta el "escribiendo" al enviar. */
  const stopTyping = React.useCallback(() => {
    if (typingIdleTimerRef.current) clearTimeout(typingIdleTimerRef.current);
    lastTypingSentAtRef.current = 0;
    if (conversationUuid) {
      socketRef.current?.emit("typing", { conversationUuid, isTyping: false });
    }
  }, [conversationUuid]);

  return {
    liveMessages,
    offerStatusByUuid,
    readByOtherAt,
    isOtherTyping,
    isClosedLive,
    isConnected,
    sendMessage,
    notifyTyping,
    stopTyping,
  };
};
