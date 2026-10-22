import { MessageType, OfferStatus } from "@/graphql/enums";
import { shortDate } from "@/utils/utils";
import type {
  ChatListItem,
  ChatMessage,
  ChatThreadMessage,
  PendingMessage,
} from "./chat.types";

const DAY_MS = 24 * 60 * 60 * 1000;

interface MergeOptions {
  /** Mensajes del servidor (fuente de verdad). */
  serverMessages: ChatMessage[];
  /** Recibidos por socket después de la última carga. */
  liveMessages: ChatMessage[];
  /** Propios aún sin confirmar (enviando / fallidos). */
  pendingMessages: PendingMessage[];
  /** Estados de oferta llegados por socket (`offers_updated`). */
  offerStatusByUuid: Record<string, OfferStatus>;
  /** La otra parte leyó hasta este instante (`messages_read`). */
  readByOtherAt: string | null;
  myUuid?: string;
}

const toThreadMessage = (pending: PendingMessage, myUuid?: string): ChatThreadMessage => ({
  uuid: pending.tempId,
  tempId: pending.tempId,
  type: pending.type,
  messageText: pending.content ?? null,
  offerAmount: pending.offerAmount ?? null,
  offerStatus: pending.type === MessageType.Offer ? OfferStatus.Pending : null,
  isRead: false,
  createdAt: pending.createdAt,
  sender: myUuid ? { uuid: myUuid } : null,
  files: (pending.files ?? []).map((file, index) => ({
    uuid: `${pending.tempId}-${index}`,
    fileUrl: file.url,
    fileType: file.type,
  })),
  localStatus: pending.status,
});

/**
 * Une el historial ya cargado ("ver anteriores") con la página más reciente:
 * sin duplicados y en orden cronológico (las páginas se solapan al recargar).
 */
export const combineMessagePages = (
  olderMessages: ChatMessage[],
  latestMessages: ChatMessage[],
): ChatMessage[] => {
  if (olderMessages.length === 0) return latestMessages;
  const byUuid = new Map<string, ChatMessage>();
  [...olderMessages, ...latestMessages].forEach((message) => byUuid.set(message.uuid, message));
  return [...byUuid.values()].sort(
    (first, second) => new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime(),
  );
};

/**
 * Hilo visible = servidor + socket (sin duplicar) + pendientes locales.
 * Los estados de oferta del socket pisan a los del servidor, y los mensajes
 * propios cuentan como leídos solo si son ANTERIORES a la última lectura del
 * otro (antes, una lectura marcaba también los mensajes que vinieran después).
 */
export const mergeChatMessages = ({
  serverMessages,
  liveMessages,
  pendingMessages,
  offerStatusByUuid,
  readByOtherAt,
  myUuid,
}: MergeOptions): ChatThreadMessage[] => {
  const serverUuids = new Set(serverMessages.map((message) => message.uuid));
  const readAtMs = readByOtherAt ? new Date(readByOtherAt).getTime() : null;

  const confirmed: ChatThreadMessage[] = [
    ...serverMessages,
    ...liveMessages.filter((message) => !serverUuids.has(message.uuid)),
  ].map((message) => {
    const offerStatus = offerStatusByUuid[message.uuid] ?? message.offerStatus;
    const isMine = !!myUuid && message.sender?.uuid === myUuid;
    const isReadLive =
      isMine && readAtMs != null && new Date(message.createdAt).getTime() <= readAtMs;
    return { ...message, offerStatus, isRead: message.isRead || isReadLive };
  });

  return [...confirmed, ...pendingMessages.map((pending) => toThreadMessage(pending, myUuid))];
};

const dayKey = (iso: string): string => {
  const date = new Date(iso);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
};

const startOfDayMs = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** "Hoy", "Ayer", día de la semana (últimos 7 días) o fecha corta. */
export const getDaySeparatorLabel = (iso: string, now: Date = new Date()): string => {
  const daysAgo = Math.round((startOfDayMs(now) - startOfDayMs(new Date(iso))) / DAY_MS);
  if (daysAgo === 0) return "Hoy";
  if (daysAgo === 1) return "Ayer";
  if (daysAgo > 1 && daysAgo < 7) {
    return new Date(iso).toLocaleDateString("es-NI", { weekday: "long" });
  }
  return shortDate(iso);
};

/** Hora de un mensaje de la lista: hora si es de hoy; si no, "Ayer", día o fecha. */
export const getConversationTimeLabel = (iso: string, now: Date = new Date()): string => {
  const label = getDaySeparatorLabel(iso, now);
  if (label !== "Hoy") return label;
  return new Date(iso).toLocaleTimeString("es-NI", { hour: "2-digit", minute: "2-digit" });
};

/** Intercala separadores de día entre los mensajes (orden cronológico). */
export const buildChatListItems = (messages: ChatThreadMessage[]): ChatListItem[] => {
  const items: ChatListItem[] = [];
  let previousDay: string | null = null;
  for (const message of messages) {
    const currentDay = dayKey(message.createdAt);
    if (currentDay !== previousDay) {
      items.push({
        kind: "day",
        key: `day-${currentDay}`,
        label: getDaySeparatorLabel(message.createdAt),
      });
      previousDay = currentDay;
    }
    items.push({ kind: "message", key: message.uuid, message });
  }
  return items;
};

/** Oferta aceptada del hilo (el acuerdo), si existe. */
export const findAcceptedOffer = (messages: ChatMessage[]): ChatMessage | null =>
  messages.find(
    (message) =>
      message.type === MessageType.Offer && message.offerStatus === OfferStatus.Accepted,
  ) ?? null;

export const isImageFile = (fileType: string): boolean => fileType.startsWith("image/");

export const OFFER_STATUS_LABELS: Record<OfferStatus, string> = {
  [OfferStatus.Pending]: "Pendiente",
  [OfferStatus.Accepted]: "Aceptada",
  [OfferStatus.Rejected]: "Rechazada",
  [OfferStatus.Countered]: "Reemplazada por otra oferta",
};

/** Identificador local para mensajes optimistas. */
export const createTempId = (): string =>
  `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
