import React from "react";
import { useLocalSearchParams } from "expo-router";
import { useApolloClient, useMutation, useQuery } from "@apollo/client";
import * as DocumentPicker from "expo-document-picker";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { friendlyError } from "@/lib/errors";
import { uploadFile } from "@/lib/upload";
import { BookingStatus, MessageType, UserRole } from "@/graphql/enums";
import {
  CONVERSATION_DETAIL,
  MARK_CONVERSATION_READ,
  RESPOND_TO_OFFER,
} from "@/utils/querys";
import { CHAT_MESSAGES_PAGE_SIZE } from "@/utils/data";
import { useChatSocket, type SendMessagePayload } from "./use-chat-socket";
import { useChatHistory } from "./use-chat-history";
import {
  buildChatListItems,
  combineMessagePages,
  createTempId,
  findAcceptedOffer,
  mergeChatMessages,
} from "./chat.helpers";
import type { ChatConversation, ChatMessage, PendingMessage } from "./chat.types";

/** Agrupa marcar-leído: una ráfaga de mensajes produce UNA consulta, no tres por mensaje. */
const MARK_READ_DELAY_MS = 1200;
const EMPTY_MESSAGES: ChatMessage[] = [];
const NEGOTIABLE_STATUSES = new Set<BookingStatus>([
  BookingStatus.Pending,
  BookingStatus.Accepted,
  BookingStatus.OnTheWay,
]);

/** Estado y acciones del hilo de chat (rol-agnóstico: cliente o profesional). */
export const useChatThread = () => {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  const { user, updateSession } = useAuth();
  const toast = useToast();
  const apollo = useApolloClient();
  const myUuid = user?.uuid;

  const [pendingMessages, setPendingMessages] = React.useState<PendingMessage[]>([]);
  const [isUploading, setIsUploading] = React.useState<boolean>(false);
  const [respondingOfferUuid, setRespondingOfferUuid] = React.useState<string | null>(null);
  const markReadTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data, loading, error, refetch } = useQuery<{ conversation: ChatConversation | null }>(
    CONVERSATION_DETAIL,
    {
      variables: { uuid: uuid ?? "", take: CHAT_MESSAGES_PAGE_SIZE },
      skip: !uuid,
      fetchPolicy: "network-only",
    },
  );
  const [markRead] = useMutation(MARK_CONVERSATION_READ);
  const [respondToOffer] = useMutation(RESPOND_TO_OFFER);

  const scheduleMarkRead = React.useCallback(() => {
    if (!uuid || !myUuid) return;
    if (markReadTimerRef.current) clearTimeout(markReadTimerRef.current);
    markReadTimerRef.current = setTimeout(() => {
      markRead({ variables: { conversationUuid: uuid, userUuid: myUuid } })
        .then(() => {
          void updateSession();
          void apollo.refetchQueries({ include: ["MyConversations"] });
        })
        .catch(() => undefined); // marcar leído nunca debe interrumpir el chat
    }, MARK_READ_DELAY_MS);
  }, [uuid, myUuid, markRead, updateSession, apollo]);

  React.useEffect(() => {
    scheduleMarkRead();
    return () => {
      if (markReadTimerRef.current) clearTimeout(markReadTimerRef.current);
    };
  }, [scheduleMarkRead]);

  const socket = useChatSocket(uuid, myUuid, {
    onResync: () => void refetch(),
    onIncomingMessage: scheduleMarkRead,
    onOfferAccepted: () => void refetch(),
    onSessionExpired: () => void refetch(),
  });

  const conversation = data?.conversation ?? null;
  const history = useChatHistory(uuid, conversation?.messagePage);
  const latestMessages = conversation?.messagePage.data ?? EMPTY_MESSAGES;
  const serverMessages = React.useMemo(
    () => combineMessagePages(history.olderMessages, latestMessages),
    [history.olderMessages, latestMessages],
  );
  const messages = React.useMemo(
    () =>
      mergeChatMessages({
        serverMessages,
        liveMessages: socket.liveMessages,
        pendingMessages,
        offerStatusByUuid: socket.offerStatusByUuid,
        readByOtherAt: socket.readByOtherAt,
        myUuid,
      }),
    [
      serverMessages,
      socket.liveMessages,
      pendingMessages,
      socket.offerStatusByUuid,
      socket.readByOtherAt,
      myUuid,
    ],
  );
  const listItems = React.useMemo(() => buildChatListItems(messages), [messages]);

  const isClient = !!conversation && conversation.client.uuid === myUuid;
  // Del rol de la sesión (no de la conversación, que aún puede estar cargando).
  const roleBasePath = user?.role?.value === UserRole.Professional ? "/professional" : "/client";
  const counterpart = conversation
    ? isClient
      ? conversation.professional
      : conversation.client
    : null;
  const booking = conversation?.booking ?? null;
  const isClosed = !!conversation?.isClosed || socket.isClosedLive;
  const acceptedOffer = findAcceptedOffer(messages);
  const canMakeOffer =
    !isClosed && !acceptedOffer && (!booking || NEGOTIABLE_STATUSES.has(booking.status));

  // ── Envío optimista con confirmación del servidor ────────────────────────
  const updatePending = (tempId: string, patch: Partial<PendingMessage>) =>
    setPendingMessages((previous) =>
      previous.map((pending) => (pending.tempId === tempId ? { ...pending, ...patch } : pending)),
    );

  const deliver = async (pending: PendingMessage) => {
    const payload: SendMessagePayload = {
      messageType: pending.type,
      content: pending.content,
      offerAmount: pending.offerAmount,
      files: pending.files,
    };
    try {
      await socket.sendMessage(payload);
      // El servidor ya lo reenvió a la sala (`new_message`): sale de pendientes.
      setPendingMessages((previous) => previous.filter((item) => item.tempId !== pending.tempId));
    } catch (err) {
      updatePending(pending.tempId, { status: "failed" });
      toast.error(friendlyError(err, err instanceof Error ? err.message : "No se pudo enviar."));
    }
  };

  const enqueue = (draft: Omit<PendingMessage, "tempId" | "createdAt" | "status">) => {
    const pending: PendingMessage = {
      ...draft,
      tempId: createTempId(),
      createdAt: new Date().toISOString(),
      status: "sending",
    };
    setPendingMessages((previous) => [...previous, pending]);
    void deliver(pending);
  };

  const sendText = (text: string) => {
    const content = text.trim();
    if (!content) return;
    socket.stopTyping();
    enqueue({ type: MessageType.Text, content });
  };

  const sendOffer = (amount: number) => {
    if (!(amount > 0)) {
      toast.warning("Ingrese un monto mayor a 0.");
      return;
    }
    enqueue({ type: MessageType.Offer, offerAmount: amount });
  };

  const retryMessage = (tempId: string) => {
    const pending = pendingMessages.find((item) => item.tempId === tempId);
    if (!pending) return;
    updatePending(tempId, { status: "sending" });
    void deliver({ ...pending, status: "sending" });
  };

  const discardMessage = (tempId: string) =>
    setPendingMessages((previous) => previous.filter((item) => item.tempId !== tempId));

  const pickAndSendFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["image/*", "application/pdf"],
      copyToCacheDirectory: true,
    });
    const asset = result.canceled ? null : result.assets?.[0];
    if (!asset) return;
    setIsUploading(true);
    try {
      const fileType = asset.mimeType ?? "application/octet-stream";
      const url = await uploadFile({ uri: asset.uri, name: asset.name ?? "archivo", type: fileType });
      enqueue({ type: MessageType.Text, files: [{ url, type: fileType }] });
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo subir el archivo."));
    } finally {
      setIsUploading(false);
    }
  };

  const respondOffer = async (messageUuid: string, accept: boolean) => {
    if (!myUuid) return;
    setRespondingOfferUuid(messageUuid);
    try {
      await respondToOffer({ variables: { messageUuid, userUuid: myUuid, accept } });
      await refetch();
      void updateSession();
      toast.success(accept ? "¡Acuerdo cerrado!" : "Oferta rechazada");
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo responder a la oferta."));
      void refetch(); // pudo quedar vieja: mostrar el estado real
    } finally {
      setRespondingOfferUuid(null);
    }
  };

  return {
    myUuid,
    conversation,
    counterpart,
    booking,
    isClient,
    roleBasePath,
    isClosed,
    isLoading: loading && !conversation,
    error,
    refetch,
    listItems,
    acceptedOffer,
    canMakeOffer,
    isUploading,
    respondingOfferUuid,
    hasOlderMessages: history.hasOlderMessages,
    isLoadingOlder: history.isLoadingOlder,
    loadOlderMessages: history.loadOlderMessages,
    isOtherTyping: socket.isOtherTyping,
    isConnected: socket.isConnected,
    notifyTyping: socket.notifyTyping,
    sendText,
    sendOffer,
    retryMessage,
    discardMessage,
    pickAndSendFile,
    respondOffer,
  };
};

export type ChatThreadApi = ReturnType<typeof useChatThread>;
