import {
  BOOKING_TIMELINE_STEPS,
  CALENDAR_EVENT_DURATION_MINUTES,
  CANCELLATION_REASON_LABELS,
} from "@/utils/data";
import type { CalendarEventInput } from "@/hook/useAddToCalendar";
import type { CancellationSummary, ClientBookingDetail } from "./types";

const MINUTE_MS = 60 * 1000;

/** Índice del paso actual en el timeline (-1 si el estado no forma parte de él). */
export const getTimelineStepIndex = (booking: ClientBookingDetail): number =>
  BOOKING_TIMELINE_STEPS.findIndex((step) => step.status === booking.status);

/** "Municipio, Departamento" del profesional. */
export const getProfessionalLocation = (booking: ClientBookingDetail): string =>
  [booking.professional.municipality?.name, booking.professional.city?.name]
    .filter(Boolean)
    .join(", ");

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
