import React from "react";
import { useFocusEffect } from "expo-router";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { useProfessional } from "@/context/professional";
import { BookingStatus } from "@/graphql/enums";
import {
  PROFESSIONAL_BOOKINGS,
  MY_SERVICES,
  UPDATE_BOOKING_STATUS,
} from "@/utils/querys";

export interface DashboardBooking {
  uuid: string;
  title: string;
  status: BookingStatus;
  scheduledAt: string;
  address?: string | null;
  totalPrice?: number | null;
  client: { firstname: string; lastname: string };
  service?: { title: string } | null;
}

/** Lógica del panel del profesional: queries, métricas derivadas y acciones. */
export const useDashboard = () => {
  const { user } = useAuth();
  const { hasActiveSubscription } = useProfessional();
  const toast = useToast();

  const { data, loading, refetch } = useQuery(PROFESSIONAL_BOOKINGS, {
    variables: { professionalUuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const { data: svcData, refetch: refetchServices } = useQuery(MY_SERVICES, {
    variables: { professionalUuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const [updateBooking, { loading: completing }] =
    useMutation(UPDATE_BOOKING_STATUS);
  const [refreshing, setRefreshing] = React.useState(false);

  // Al volver a la pantalla (ej. desde el detalle de una reserva) refrescamos
  // para reflejar cambios de estado hechos en otra vista.
  useFocusEffect(
    React.useCallback(() => {
      if (user?.uuid) {
        refetch();
        refetchServices();
      }
    }, [user?.uuid, refetch, refetchServices]),
  );

  // Pull-to-refresh manual (deslizar hacia abajo).
  const onRefresh = React.useCallback(async () => {
    if (!user?.uuid) return;
    setRefreshing(true);
    try {
      await Promise.all([refetch(), refetchServices()]);
    } finally {
      setRefreshing(false);
    }
  }, [user?.uuid, refetch, refetchServices]);

  const bookings: DashboardBooking[] = data?.bookings?.data ?? [];
  const services: { isActive: boolean }[] = svcData?.services?.data ?? [];

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const pending = bookings.filter((b) => b.status === BookingStatus.Pending);
  const inProgress = bookings.filter(
    (b) => b.status === BookingStatus.InProgress,
  );
  const activeBooking =
    bookings.find((b) => b.status === BookingStatus.OnTheWay) ??
    bookings.find((b) => b.status === BookingStatus.InProgress) ??
    null;

  const agendaStatuses = [BookingStatus.Pending, BookingStatus.Accepted];
  const activeBookings = bookings
    .filter((b) => agendaStatuses.includes(b.status))
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
    );
  const upcoming = activeBookings.filter(
    (b) => new Date(b.scheduledAt).getTime() >= now.getTime(),
  );
  const agenda = upcoming.length > 0 ? upcoming : activeBookings;
  const heroJob = activeBooking ?? agenda[0] ?? null;
  const heroIsActive = activeBooking != null;

  // Trabajos del día de hoy (activos), ordenados por hora — sección horizontal.
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  const todayBookings = bookings
    .filter(
      (b) =>
        [
          BookingStatus.Pending,
          BookingStatus.Accepted,
          BookingStatus.OnTheWay,
          BookingStatus.InProgress,
        ].includes(b.status) && isSameDay(new Date(b.scheduledAt), now),
    )
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
    );

  const pendingEarnings = bookings
    .filter((b) =>
      [
        BookingStatus.Accepted,
        BookingStatus.OnTheWay,
        BookingStatus.InProgress,
      ].includes(b.status),
    )
    .reduce((s, b) => s + (b.totalPrice ?? 0), 0);
  const completedThisMonth = bookings.filter(
    (b) =>
      b.status === BookingStatus.Completed &&
      new Date(b.scheduledAt).getTime() >= startOfMonth.getTime(),
  );
  const earnedThisMonth = completedThisMonth.reduce(
    (s, b) => s + (b.totalPrice ?? 0),
    0,
  );
  const activeServices = services.filter((s) => s.isActive).length;

  const completeJob = async (uuid: string) => {
    try {
      await updateBooking({
        variables: { input: { uuid, status: BookingStatus.Completed } },
      });
      await refetch();
      toast.success("Trabajo completado");
    } catch (err: any) {
      toast.error(err.message || "No se pudo completar el trabajo.");
    }
  };

  return {
    user,
    hasActiveSubscription,
    loading,
    bookings,
    pending,
    inProgress,
    agenda,
    heroJob,
    heroIsActive,
    todayBookings,
    pendingEarnings,
    earnedThisMonth,
    completedThisMonth,
    activeServices,
    completing,
    completeJob,
    refreshing,
    onRefresh,
  };
};
