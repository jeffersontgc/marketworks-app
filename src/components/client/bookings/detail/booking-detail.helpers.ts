import { BookingStatus } from "@/graphql/enums";
import {
  BOOKING_HISTORY_STEPS,
  CALENDAR_EVENT_DURATION_MINUTES,
  CANCELLATION_REASON_LABELS,
} from "@/utils/data";
import type { CalendarEventInput } from "@/hook/useAddToCalendar";
import type { BookingHistoryStep, CancellationSummary, ClientBookingDetail } from "./types";

const MINUTE_MS = 60 * 1000;

/** Quién canceló (respecto al cliente que mira) y el motivo legible. */
export const getCancellationSummary = (
  booking: ClientBookingDetail,
  clientUuid?: string,
): CancellationSummary => ({
  cancelledByClient: !!clientUuid && booking.cancelledBy?.uuid === clientUuid,
  reasonLabel: booking.cancellationReason
    ? CANCELLATION_REASON_LABELS[booking.cancellationReason]
    : null,
  note: booking.cancellationNote?.trim() || null,
  cancelledAt: booking.cancelledAt ?? null,
});

/** Evento de calendario para la cita: título del servicio + profesional. */
export const buildBookingCalendarEvent = (
  booking: ClientBookingDetail,
): CalendarEventInput => {
  const startDate = new Date(booking.scheduledAt);
  const professionalName = `${booking.professional.firstname} ${booking.professional.lastname}`;
  return {
    title: `${booking.service?.title ?? booking.title} · ${professionalName}`,
    startDate,
    endDate: new Date(startDate.getTime() + CALENDAR_EVENT_DURATION_MINUTES * MINUTE_MS),
    notes: `Reserva en MarketWorks con ${professionalName}.`,
  };
};

/** Una cita ya pasada no tiene sentido agregarla al calendario. */
export const isUpcoming = (booking: ClientBookingDetail): boolean =>
  new Date(booking.scheduledAt).getTime() > Date.now();

/**
 * Pasos de la historia con su estado visual. La hora solo existe para los
 * pasos que el backend registra: solicitada (`createdAt`) y en curso (`startedAt`).
 * Una cancelada muestra lo solicitado y la cancelación (no se sabe qué pasos hubo entre medio).
 */
export const getHistorySteps = (booking: ClientBookingDetail): BookingHistoryStep[] => {
  const requested = BOOKING_HISTORY_STEPS[0];
  if (booking.status === BookingStatus.Cancelled) {
    return [
      { ...requested, state: "done", time: booking.createdAt ?? null },
      { ...requested, status: BookingStatus.Cancelled, label: "Cancelada", state: "cancelled", time: booking.cancelledAt ?? null },
    ];
  }
  const currentIndex = BOOKING_HISTORY_STEPS.findIndex((step) => step.status === booking.status);
  const isCompleted = booking.status === BookingStatus.Completed;
  return BOOKING_HISTORY_STEPS.map((step, index) => {
    const state: BookingHistoryStep["state"] =
      index < currentIndex || (isCompleted && index === currentIndex)
        ? "done"
        : index === currentIndex
          ? "current"
          : "todo";
    const time =
      step.status === BookingStatus.Pending
        ? booking.createdAt
        : step.status === BookingStatus.InProgress
          ? booking.startedAt
          : null;
    return { ...step, state, time: state === "todo" ? null : (time ?? null) };
  });
};

/** "1 h 12 min" / "25 min" desde que empezó el trabajo. */
export const formatElapsed = (fromIso: string, now: Date = new Date()): string => {
  const totalMinutes = Math.max(0, Math.floor((now.getTime() - new Date(fromIso).getTime()) / MINUTE_MS));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours} h ${minutes} min` : `${minutes} min`;
};
