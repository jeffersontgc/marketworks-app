import React from "react";
import { useFocusEffect } from "expo-router";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { useProfessional } from "@/context/professional";
import { BookingStatus } from "@/graphql/enums";
import {
  PROFESSIONAL_BOOKINGS,
  UPCOMING_BOOKINGS,
  PROFESSIONAL_DASHBOARD_STATS,
  MY_SERVICES,
  SERVICE_REVIEWS,
  BASIC_ANALYTICS,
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

export interface DashboardReview {
  uuid: string;
  rating: number;
  comment?: string | null;
  replyText?: string | null;
  createdAt: string;
  client?: { firstname: string; lastname: string; pictureProfile?: string | null } | null;
}

/** Lógica del panel del profesional: queries, métricas derivadas y acciones. */
export const useDashboard = () => {
  const { user } = useAuth();
  const { hasActiveSubscription, userDocs } = useProfessional();
  const toast = useToast();

  const { data, loading, refetch } = useQuery(PROFESSIONAL_BOOKINGS, {
    variables: { professionalUuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  // Conteo de servicios activos para el stat del dashboard (no es una lista
  // paginada): pedimos un tope alto para no subcontar.
  const { data: svcData, refetch: refetchServices } = useQuery(MY_SERVICES, {
    variables: { professionalUuid: user?.uuid ?? "", page: 1, take: 100 },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  // Reseñas (para reputación): solo Pro.
  const { data: reviewsData } = useQuery(SERVICE_REVIEWS, {
    variables: { professionalUuid: user?.uuid ?? "", take: 20 },
    skip: !user?.uuid || !hasActiveSubscription,
    fetchPolicy: "cache-and-network",
  });
  // Montos del mes EXACTOS (agregados server-side, no desde la lista acotada).
  const { data: finData, refetch: refetchFin } = useQuery(BASIC_ANALYTICS, {
    variables: { uuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const fin = finData?.professionalFinancials;
  // Agenda (próximas reservas activas) resuelta server-side: completa y
  // ordenada por fecha, sin depender del límite de la lista general.
  const { data: upcomingData, refetch: refetchUpcoming } = useQuery(
    UPCOMING_BOOKINGS,
    {
      variables: { professionalUuid: user?.uuid ?? "", take: 10 },
      skip: !user?.uuid,
      fetchPolicy: "cache-and-network",
    },
  );
  // Métricas agregadas (tasa de aceptación, reseñas sin responder) sobre todo
  // el histórico, no sobre la lista acotada.
  const { data: statsData, refetch: refetchStats } = useQuery(
    PROFESSIONAL_DASHBOARD_STATS,
    {
      variables: { professionalUuid: user?.uuid ?? "" },
      skip: !user?.uuid,
      fetchPolicy: "cache-and-network",
    },
  );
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
        refetchFin();
        refetchUpcoming();
        refetchStats();
      }
    }, [
      user?.uuid,
      refetch,
      refetchServices,
      refetchFin,
      refetchUpcoming,
      refetchStats,
    ]),
  );

  // Pull-to-refresh manual (deslizar hacia abajo).
  const onRefresh = React.useCallback(async () => {
    if (!user?.uuid) return;
    setRefreshing(true);
    try {
      await Promise.all([
        refetch(),
        refetchServices(),
        refetchFin(),
        refetchUpcoming(),
        refetchStats(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [
    user?.uuid,
    refetch,
    refetchServices,
    refetchFin,
    refetchUpcoming,
    refetchStats,
  ]);

  const bookings: DashboardBooking[] = data?.bookings?.data ?? [];
  const services: { isActive: boolean }[] = svcData?.services?.data ?? [];

  const now = new Date();

  const pending = bookings.filter((b) => b.status === BookingStatus.Pending);
  const inProgress = bookings.filter(
    (b) => b.status === BookingStatus.InProgress,
  );
  const activeBooking =
    bookings.find((b) => b.status === BookingStatus.OnTheWay) ??
    bookings.find((b) => b.status === BookingStatus.InProgress) ??
    null;

  // Agenda: próximas reservas activas resueltas en el backend (completa y
  // ordenada por fecha; ya no se filtra sobre la lista acotada ni con el reloj
  // del dispositivo).
  const agenda: DashboardBooking[] = upcomingData?.upcomingBookings ?? [];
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

  // Exactos (server-side), independientes del límite de la lista de reservas.
  const pendingEarnings = fin?.pendingEarningsNio ?? 0;
  const earnedThisMonth = fin?.earnedThisMonthNio ?? 0;
  const completedThisMonthCount = fin?.monthlyCompletedJobsCount ?? 0;
  const activeServices = services.filter((s) => s.isActive).length;

  // ── Reputación (Pro) ────────────────────────────────────────────────────
  const reviews: DashboardReview[] = reviewsData?.reviews ?? [];
  const recentReviews = reviews.slice(0, 3);
  const rating = user?.rating ?? 0;
  const reviewsCount = user?.reviewsCount ?? 0;
  // Reseñas sin responder: conteo server-side (sobre todo el histórico).
  const pendingReplyCount =
    statsData?.professionalDashboardStats?.pendingReplyCount ?? 0;

  // ── Resumen del mes (Pro) ───────────────────────────────────────────────
  // Tasa de aceptación server-side (sobre todo el histórico, no la lista acotada).
  const acceptanceRate =
    statsData?.professionalDashboardStats?.acceptanceRate ?? 0;

  // ── Verificación / perfil (Pro) ─────────────────────────────────────────
  const isVerified = !!user?.isVerified;
  const verificationStatus = user?.verificationStatus ?? null;
  const docsCount = userDocs.length;

  const completeJob = async (uuid: string) => {
    try {
      await updateBooking({
        variables: { input: { uuid, status: BookingStatus.Completed, actorUuid: user?.uuid } },
      });
      await refetch();
      toast.success("Trabajo completado");
    } catch (err: any) {
      toast.error(err.message || "No se pudo completar el trabajo.");
    }
  };

  const acceptBooking = async (uuid: string) => {
    try {
      await updateBooking({
        variables: { input: { uuid, status: BookingStatus.Accepted, actorUuid: user?.uuid } },
      });
      await refetch();
      toast.success("Reserva aceptada");
    } catch (err: any) {
      toast.error(err.message || "No se pudo aceptar la reserva.");
    }
  };

  const rejectBooking = async (uuid: string) => {
    try {
      await updateBooking({
        variables: { input: { uuid, status: BookingStatus.Cancelled, actorUuid: user?.uuid } },
      });
      await refetch();
      toast.success("Reserva rechazada");
    } catch (err: any) {
      toast.error(err.message || "No se pudo rechazar la reserva.");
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
    completedThisMonthCount,
    activeServices,
    completing,
    completeJob,
    acceptBooking,
    rejectBooking,
    // Reputación (Pro)
    recentReviews,
    pendingReplyCount,
    rating,
    reviewsCount,
    // Resumen del mes (Pro)
    acceptanceRate,
    // Verificación (Pro)
    isVerified,
    verificationStatus,
    docsCount,
    refreshing,
    onRefresh,
  };
};
