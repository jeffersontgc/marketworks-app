import { useQuery } from "@apollo/client";
import { useCallback } from "react";
import { useAuth } from "@/context/auth";
import { BookingStatus, NotificationType } from "@/graphql/enums";
import { CLIENT_BOOKINGS, RECENT_NOTIFICATIONS } from "@/utils/querys";
import { ACTIVE_BOOKING_STATUSES } from "@/utils/data";

export interface ClientBooking {
  uuid: string;
  title: string;
  status: BookingStatus;
  scheduledAt: string;
  startedAt?: string | null;
  totalPrice?: number | null;
  startPin?: string | null;
  address?: string | null;
  service?: { title: string } | null;
  professional: {
    firstname: string;
    lastname: string;
    pictureProfile?: string | null;
    isVerified?: boolean | null;
  };
  conversation?: { uuid: string } | null;
  review?: { rating: number } | null;
}

export interface ClientNotification {
  uuid: string;
  type: NotificationType;
  title: string;
  description: string;
  isRead: boolean;
  createdAt: string;
  redirectUuid?: string | null;
}

/**
 * Lógica del panel del cliente: reservas + notificaciones recientes, métricas
 * derivadas (activas, completadas, gasto, reseñas) y selección del "hero".
 */
export const useClientDashboard = () => {
  const { user } = useAuth();

  const { data, loading, refetch: refetchBookings } = useQuery(
    CLIENT_BOOKINGS,
    {
      variables: { clientUuid: user?.uuid ?? "" },
      skip: !user?.uuid,
      fetchPolicy: "cache-and-network",
    },
  );
  const { data: notifData, refetch: refetchNotifications } = useQuery(
    RECENT_NOTIFICATIONS,
    {
      variables: { userUuid: user?.uuid ?? "", take: 5 },
      skip: !user?.uuid,
      fetchPolicy: "cache-and-network",
    },
  );

  const refresh = useCallback(async () => {
    if (!user?.uuid) return;

    await Promise.all([
      refetchBookings({ clientUuid: user.uuid }),
      refetchNotifications({ userUuid: user.uuid, take: 5 }),
    ]);
  }, [refetchBookings, refetchNotifications, user?.uuid]);

  const bookings: ClientBooking[] = data?.bookings?.data ?? [];
  const notifications: ClientNotification[] =
    notifData?.notifications?.data ?? [];

  const active = bookings.filter((b) => ACTIVE_BOOKING_STATUSES.has(b.status));
  const completed = bookings.filter(
    (b) => b.status === BookingStatus.Completed,
  );
  const pendingReview = completed.filter((b) => !b.review);
  const reviewsWritten = bookings.filter((b) => b.review).length;
  const totalSpent = completed.reduce((acc, b) => acc + (b.totalPrice ?? 0), 0);

  // Hero: prioriza el servicio EN PROGRESO; si no, la próxima reserva activa.
  const inProgress = bookings.find(
    (b) => b.status === BookingStatus.InProgress,
  );
  const upcoming = [...active]
    .filter((b) => b.status !== BookingStatus.InProgress)
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
    );
  const hero = inProgress ?? upcoming[0];
  const activeList = active
    .filter((b) => b.uuid !== hero?.uuid)
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
    );

  // Reservas activas del día de hoy (tira horizontal), ordenadas por hora.
  const now = new Date();
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  const todayBookings = active
    .filter((b) => isSameDay(new Date(b.scheduledAt), now))
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
    );

  return {
    user,
    loading,
    bookings,
    notifications,
    active,
    completed,
    pendingReview,
    reviewsWritten,
    totalSpent,
    inProgress,
    hero,
    activeList,
    todayBookings,
    refresh,
    unreadMessages: user?.unreadMessages ?? 0,
    unreadNotifications: user?.unreadNotifications ?? 0,
  };
};
