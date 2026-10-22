import type { MessageType, OfferStatus } from "@/graphql/enums";

export interface ChatMessage {
  uuid: string;
  type: MessageType;
  messageText?: string | null;
  offerAmount?: number | null;
  offerStatus?: OfferStatus | null;
  isRead?: boolean | null;
  createdAt: string;
  sender?: { uuid: string; firstname?: string } | null;
  files?: { uuid: string; fileUrl: string; fileType: string }[] | null;
}

interface MergeMessagesOptions {
  /** Mensajes del servidor (fuente de verdad: estado de ofertas, leídos…). */
  serverMessages: ChatMessage[];
  /** Mensajes recibidos por socket después de la última carga. */
  liveMessages: ChatMessage[];
  /** La otra parte leyó la conversación (evento `messages_read`). */
  isReadByOther: boolean;
  myUuid?: string;
}

/**
 * Hilo visible: lo del servidor + lo llegado por socket que aún no trae el
 * servidor (sin duplicar por uuid). El servidor manda: tras un refetch, su
 * versión de cada mensaje reemplaza a la del socket.
 */
export const mergeChatMessages = ({
  serverMessages,
  liveMessages,
  isReadByOther,
  myUuid,
}: MergeMessagesOptions): ChatMessage[] => {
  const serverUuids = new Set(serverMessages.map((message) => message.uuid));
  const merged = [
    ...serverMessages,
    ...liveMessages.filter((message) => !serverUuids.has(message.uuid)),
  ];
  if (!isReadByOther || !myUuid) return merged;
  return merged.map((message) =>
    message.sender?.uuid === myUuid ? { ...message, isRead: true } : message,
  );
};
