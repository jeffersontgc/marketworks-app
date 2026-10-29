/** Tipos del detalle de reserva del cliente (espejo de `CLIENT_BOOKING_DETAIL`). */

import type { BookingCancellationReason, BookingStatus } from "@/graphql/enums";
import type { BookingStep } from "@/utils/data";

/** Paso de la historia del detalle, listo para pintar. */
export interface BookingHistoryStep extends Omit<BookingStep, "status"> {
  status: BookingStatus;
  state: "done" | "current" | "todo" | "cancelled";
  /** Hora registrada del paso (solo las que el backend guarda). */
  time: string | null;
}

export interface ClientBookingDetail {
  uuid: string;
  title: string;
  description?: string | null;
  status: BookingStatus;
  scheduledAt: string;
  createdAt?: string | null;
  startedAt?: string | null;
  totalPrice?: number | null;
  startPin?: string | null;
  cancellationReason?: BookingCancellationReason | null;
  cancellationNote?: string | null;
  cancelledAt?: string | null;
  cancelledBy?: { uuid: string } | null;
  service?: {
    uuid: string;
    title: string;
    description?: string | null;
    priceType?: string | null;
    photo?: string | null;
  } | null;
  professional: {
    uuid: string;
    firstname: string;
    lastname: string;
    pictureProfile?: string | null;
    isVerified?: boolean | null;
    rating?: number | null;
    reviewsCount?: number | null;
    phone?: string | null;
  };
  conversation?: { uuid: string } | null;
  review?: {
    rating: number;
    comment?: string | null;
    replyText?: string | null;
  } | null;
}

/** Quién canceló y por qué, ya listo para mostrar. */
export interface CancellationSummary {
  cancelledByClient: boolean;
  reasonLabel: string | null;
  note: string | null;
  cancelledAt: string | null;
}
