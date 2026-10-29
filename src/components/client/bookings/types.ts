/** Tipos del módulo "Mis reservas" del cliente (espejo de `CLIENT_BOOKINGS`). */

import type { BookingCancellationReason, BookingStatus } from "@/graphql/enums";
import type { ClientBookingFilter } from "@/utils/data";

export interface ClientBookingRow {
  uuid: string;
  title: string;
  status: BookingStatus;
  scheduledAt: string;
  startedAt?: string | null;
  totalPrice?: number | null;
  startPin?: string | null;
  cancellationReason?: BookingCancellationReason | null;
  conversation?: { uuid: string } | null;
  service?: {
    uuid: string;
    title: string;
    photo?: string | null;
    priceType?: string | null;
  } | null;
  professional: {
    uuid: string;
    firstname: string;
    lastname: string;
    pictureProfile?: string | null;
    isVerified?: boolean | null;
    rating?: number | null;
    reviewsCount?: number | null;
  };
  review?: { rating: number } | null;
}

export interface ClientBookingsData {
  bookings: {
    total: number;
    nextPage: number | null;
    data: ClientBookingRow[];
  };
}

export type BookingCounts = Record<ClientBookingFilter, number>;
