import { BookingStatus } from "@/graphql/enums";
import { CANCELLATION_REASONS } from "@/utils/data";
import type { ClientBookingRow } from "./types";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** Estados en los que una reserva puede ser "la próxima" (aún no empezó el trabajo). */
const UPCOMING_STATUSES = new Set<BookingStatus>([
  BookingStatus.Pending,
  BookingStatus.Accepted,
  BookingStatus.OnTheWay,
]);

/** Pasos del trabajo que se muestran en la tarjeta de la próxima reserva. */
export const BOOKING_STEP_LABELS = ["Solicitada", "Aceptada", "En camino", "En curso"];

const STEP_BY_STATUS: Partial<Record<BookingStatus, number>> = {
  [BookingStatus.Pending]: 1,
  [BookingStatus.Accepted]: 2,
  [BookingStatus.OnTheWay]: 3,
  [BookingStatus.InProgress]: 4,
};

/** Paso actual (1-4) de una reserva activa; 0 si no aplica. */
export const getBookingStep = (status: BookingStatus): number => STEP_BY_STATUS[status] ?? 0;

const startOfDayMs = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const getDaysFromToday = (iso: string, now: Date): number =>
  Math.round((startOfDayMs(new Date(iso)) - startOfDayMs(now)) / DAY_MS);

/** Hora corta en una sola línea: "4:00 am" (es-NI da "4:00 a. m.", que no cabe en el bloque). */
export const getCompactTimeLabel = (iso: string): string =>
  new Date(iso)
    .toLocaleTimeString("es-NI", { hour: "numeric", minute: "2-digit" })
    .replace(/\s*([ap])\.?\s*m\.?/i, (_, period: string) => ` ${period.toLowerCase()}m`)
    .trim();

/** Bloque de fecha de la tarjeta: "HOY" o "JUE", el número del día y la hora. */
export const getDateBlockParts = (iso: string, now: Date = new Date()) => {
  const date = new Date(iso);
  const isToday = getDaysFromToday(iso, now) === 0;
  return {
    isToday,
    weekday: isToday
      ? "Hoy"
      : date.toLocaleDateString("es-NI", { weekday: "short" }).replace(".", ""),
    day: String(date.getDate()),
    time: getCompactTimeLabel(iso),
  };
};

/** "Hoy", "Mañana" o "jue 30 oct". */
export const getRelativeDayLabel = (iso: string, now: Date = new Date()): string => {
  const daysFromToday = getDaysFromToday(iso, now);
  if (daysFromToday === 0) return "Hoy";
  if (daysFromToday === 1) return "Mañana";
  return new Date(iso)
    .toLocaleDateString("es-NI", { weekday: "short", day: "numeric", month: "short" })
    .replace(/\./g, "");
};

/** "en 25 min" / "en 2 h" si falta menos de un día; null si ya pasó o falta más. */
export const getTimeUntilLabel = (iso: string, now: Date = new Date()): string | null => {
  const remainingMs = new Date(iso).getTime() - now.getTime();
  if (remainingMs <= 0 || remainingMs >= DAY_MS) return null;
  if (remainingMs < HOUR_MS) return `en ${Math.max(1, Math.round(remainingMs / MINUTE_MS))} min`;
  return `en ${Math.round(remainingMs / HOUR_MS)} h`;
};

/**
 * La próxima reserva: la activa que aún no empezó con la fecha más cercana
 * (las de hoy que ya pasaron su hora también cuentan: el profesional puede venir tarde).
 */
export const getNextBooking = (
  bookings: ClientBookingRow[],
  now: Date = new Date(),
): ClientBookingRow | null => {
  const todayStartMs = startOfDayMs(now);
  const candidates = bookings
    .filter(
      (booking) =>
        UPCOMING_STATUSES.has(booking.status) &&
        new Date(booking.scheduledAt).getTime() >= todayStartMs,
    )
    .sort(
      (first, second) =>
        new Date(first.scheduledAt).getTime() - new Date(second.scheduledAt).getTime(),
    );
  return candidates[0] ?? null;
};

/** Texto del motivo de cancelación ("Encontré otro profesional"). */
export const getCancellationReasonLabel = (booking: ClientBookingRow): string | null =>
  CANCELLATION_REASONS.find((option) => option.value === booking.cancellationReason)?.label ??
  null;
