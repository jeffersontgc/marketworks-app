/** Tipos del hilo de chat (espejo de `CONVERSATION_DETAIL` y de los eventos de socket). */

import type { BookingStatus, MessageType, OfferStatus } from "@/graphql/enums";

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

/** Estado de envío de un mensaje propio que todavía no confirmó el servidor. */
export type LocalSendStatus = "sending" | "failed";

/** Mensaje propio "optimista": se muestra al instante y se confirma por ack. */
export interface PendingMessage {
  tempId: string;
  type: MessageType;
  content?: string;
  offerAmount?: number;
  files?: { url: string; type: string }[];
  createdAt: string;
  status: LocalSendStatus;
}

/** Mensaje listo para pintar (servidor o pendiente local). */
export interface ChatThreadMessage extends ChatMessage {
  localStatus?: LocalSendStatus;
  tempId?: string;
}

export interface ChatParticipant {
  uuid: string;
  firstname: string;
  lastname: string;
  pictureProfile?: string | null;
  isVerified?: boolean | null;
}

export interface ChatConversation {
  uuid: string;
  type?: string | null;
  isClosed: boolean;
  client: ChatParticipant;
  professional: ChatParticipant;
  booking?: {
    uuid: string;
    title: string;
    status: BookingStatus;
    totalPrice?: number | null;
    scheduledAt: string;
    startPin?: string | null;
    service?: { title: string } | null;
  } | null;
  messagePage: ChatMessagesPage;
}

/** Página del historial en orden cronológico; `hasMore` = hay más antiguos. */
export interface ChatMessagesPage {
  data: ChatMessage[];
  hasMore: boolean;
}

/** Elemento de la lista del hilo: separador de día o mensaje. */
export type ChatListItem =
  | { kind: "day"; key: string; label: string }
  | { kind: "message"; key: string; message: ChatThreadMessage };
