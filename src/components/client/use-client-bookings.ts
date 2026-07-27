import React from "react";
import { useQuery, NetworkStatus } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { BookingStatus } from "@/graphql/enums";
import { CLIENT_BOOKINGS } from "@/utils/querys";
import {
  ACTIVE_BOOKING_STATUSES,
  type ClientBookingFilter,
} from "@/utils/data";

export interface ClientBookingRow {
  uuid: string;
  title: string;
  status: BookingStatus;
  scheduledAt: string;
  totalPrice?: number | null;
  address?: string | null;
  service?: { title: string; photo?: string | null } | null;
  professional: {
    firstname: string;
    lastname: string;
    pictureProfile?: string | null;
    isVerified?: boolean | null;
    rating?: number | null;
    reviewsCount?: number | null;
  };
  review?: { rating: number } | null;
}

const matchesFilter = (s: BookingStatus, f: ClientBookingFilter) => {
  if (f === "all") return true;
  if (f === "active") return ACTIVE_BOOKING_STATUSES.has(s);
  if (f === "completed") return s === BookingStatus.Completed;
  return s === BookingStatus.Cancelled;
};

/**
 * Lógica de la lista de reservas del cliente: query, conteos por filtro,
 * y el listado filtrado + ordenado (activas primero, luego por fecha desc).
 */
export const useClientBookings = () => {
  const { user } = useAuth();
  const [filter, setFilter] = React.useState<ClientBookingFilter>("all");

  const { data, loading, refetch, networkStatus } = useQuery(CLIENT_BOOKINGS, {
    variables: { clientUuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });
  const refreshing = networkStatus === NetworkStatus.refetch;
  const bookings: ClientBookingRow[] = data?.bookings?.data ?? [];

  const counts: Record<ClientBookingFilter, number> = {
    all: bookings.length,
    active: bookings.filter((b) => ACTIVE_BOOKING_STATUSES.has(b.status)).length,
    completed: bookings.filter((b) => b.status === BookingStatus.Completed)
      .length,
    cancelled: bookings.filter((b) => b.status === BookingStatus.Cancelled)
      .length,
  };

  const filtered = bookings
    .filter((b) => matchesFilter(b.status, filter))
    .sort((a, b) => {
      const at = ACTIVE_BOOKING_STATUSES.has(a.status) ? 0 : 1;
      const bt = ACTIVE_BOOKING_STATUSES.has(b.status) ? 0 : 1;
      if (at !== bt) return at - bt;
      return (
        new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime()
      );
    });

  return {
    loading,
    bookings,
    counts,
    filtered,
    filter,
    setFilter,
    refetch,
    refreshing,
  };
};
