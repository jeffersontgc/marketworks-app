import React from "react";
import { useQuery } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { BookingStatus } from "@/graphql/enums";
import { PROFESSIONAL_BOOKINGS } from "@/utils/querys";

export interface ProBooking {
  uuid: string;
  title: string;
  status: BookingStatus;
  scheduledAt: string;
  service?: { title: string } | null;
  client: { firstname: string; lastname: string; pictureProfile?: string | null };
}

export type BookingFilter = BookingStatus | "ALL";

/** Lógica de la lista de reservas: query, conteos por estado, filtro y trabajo activo. */
export const useBookings = () => {
  const { user } = useAuth();
  const [filter, setFilter] = React.useState<BookingFilter>("ALL");

  const { data, loading } = useQuery(PROFESSIONAL_BOOKINGS, {
    variables: { professionalUuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const bookings: ProBooking[] = data?.bookings?.data ?? [];

  const counts = React.useMemo(() => {
    const map: Record<string, number> = { ALL: bookings.length };
    for (const b of bookings) map[b.status] = (map[b.status] ?? 0) + 1;
    return map;
  }, [bookings]);

  const visible =
    filter === "ALL" ? bookings : bookings.filter((b) => b.status === filter);

  // Solo se permite un trabajo activo (en camino o en progreso) a la vez.
  const activeBooking = bookings.find(
    (b) =>
      b.status === BookingStatus.OnTheWay ||
      b.status === BookingStatus.InProgress,
  );

  return { loading, bookings, counts, visible, activeBooking, filter, setFilter };
};
