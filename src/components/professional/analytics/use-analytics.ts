import React from "react";
import { useQuery } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useProfessional } from "@/context/professional";
import { BookingStatus } from "@/graphql/enums";
import {
  BASIC_ANALYTICS,
  PRO_ANALYTICS,
  PROFESSIONAL_BOOKINGS,
  PROFESSIONAL_VIEW_SUMMARY,
  VIEWERS,
} from "@/utils/querys";
import { MONTHS_SHORT } from "@/utils/data";

export interface TrendPoint {
  label: string;
  value: number;
  jobs: number;
}

export interface Insight {
  tone: "warn" | "good";
  text: string;
}

export interface BreakdownBooking {
  uuid: string;
  title: string;
  scheduledAt: string;
  totalPrice?: number | null;
  client: { firstname: string; lastname: string };
  service?: { title: string } | null;
}

export interface MonthBreakdown {
  key: string;
  label: string;
  total: number;
  count: number;
  bookings: BreakdownBooking[];
}

export interface RatingBucket {
  stars: number;
  count: number;
}

export interface ServicePerformance {
  serviceUuid?: string | null;
  title: string;
  bookingsCount: number;
  revenueNio: number;
}

export interface AdvancedStats {
  ratingDistribution: RatingBucket[];
  totalClientsCount: number;
  repeatClientsCount: number;
  repeatClientRate: number;
  serviceBreakdown: ServicePerformance[];
  favoritesCount: number;
  followersCount: number;
}

export interface ServiceViewCount {
  serviceUuid: string;
  title: string;
  viewsCount: number;
  viewersCount: number;
}

export interface ViewSummary {
  profileViewsCount: number;
  profileViewersCount: number;
  serviceViews: ServiceViewCount[];
}

export interface ViewerRow {
  uuid: string;
  viewerFirstname: string;
  viewerLastname: string;
  viewerPictureProfile?: string | null;
  viewerCityName?: string | null;
  viewCount: number;
  updatedAt: string;
}

/** Lógica de estadísticas del profesional: queries básicas/Pro y métricas derivadas. */
export const useAnalytics = () => {
  const { user, loading: authLoading } = useAuth();
  const { hasActiveSubscription } = useProfessional();

  const { data, refetch: refetchBasic } = useQuery(BASIC_ANALYTICS, {
    variables: { uuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });

  const { data: proData, refetch: refetchPro } = useQuery(PRO_ANALYTICS, {
    variables: { uuid: user?.uuid ?? "" },
    skip: !user?.uuid || !hasActiveSubscription,
    fetchPolicy: "cache-and-network",
  });

  // Reservas del profesional para el desglose mensual (Pro).
  const { data: bookingsData, refetch: refetchBookings } = useQuery(
    PROFESSIONAL_BOOKINGS,
    {
      variables: { professionalUuid: user?.uuid ?? "" },
      skip: !user?.uuid || !hasActiveSubscription,
      fetchPolicy: "cache-and-network",
    },
  );

  // Conteos de vistas (todos los planes).
  const { data: viewData, refetch: refetchViews } = useQuery(
    PROFESSIONAL_VIEW_SUMMARY,
    {
      variables: { professionalUuid: user?.uuid ?? "" },
      skip: !user?.uuid,
      fetchPolicy: "cache-and-network",
    },
  );
  // "Quién vio el perfil" (detalle Pro): solo se pide con suscripción activa.
  const { data: viewersData, refetch: refetchViewers } = useQuery(VIEWERS, {
    variables: { professionalUuid: user?.uuid ?? "", page: 1, take: 10 },
    skip: !user?.uuid || !hasActiveSubscription,
    fetchPolicy: "cache-and-network",
  });

  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = React.useCallback(async () => {
    if (!user?.uuid) return;
    setRefreshing(true);
    try {
      await Promise.all([
        refetchBasic(),
        refetchViews(),
        // Las queries Pro pueden estar "skipped" (Free): refetch se ignora solo.
        hasActiveSubscription ? refetchPro() : null,
        hasActiveSubscription ? refetchBookings() : null,
        hasActiveSubscription ? refetchViewers() : null,
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [
    user?.uuid,
    hasActiveSubscription,
    refetchBasic,
    refetchPro,
    refetchBookings,
    refetchViews,
    refetchViewers,
  ]);

  const fin = data?.professionalFinancials?.[0] ?? {
    totalEarnedNio: 0,
    totalEarnedUsd: 0,
    monthlyCompletedJobsCount: 0,
    jobsCompletedCount: 0,
    jobsCancelledCount: 0,
    lastWorkCompletedAt: null,
  };
  const conv = proData?.professionalConversions?.[0] ?? {
    chatsOpenedCount: 0,
    offersSentCount: 0,
    offersAcceptedCount: 0,
    offersRejectedCount: 0,
    chatToBookingRate: 0,
    lastNegotiationAt: null,
  };
  const viewSummary: ViewSummary = viewData?.professionalViewSummary ?? {
    profileViewsCount: 0,
    profileViewersCount: 0,
    serviceViews: [] as ServiceViewCount[],
  };
  const profileViewers: ViewerRow[] = viewersData?.viewers?.data ?? [];

  const adv: AdvancedStats = proData?.professionalAdvancedStats ?? {
    ratingDistribution: [1, 2, 3, 4, 5].map((stars) => ({ stars, count: 0 })),
    totalClientsCount: 0,
    repeatClientsCount: 0,
    repeatClientRate: 0,
    serviceBreakdown: [] as ServicePerformance[],
    favoritesCount: 0,
    followersCount: 0,
  };
  const rep = data?.professionalReputation?.[0] ?? {
    avgRating: 0,
    totalReviewsCount: 0,
    fiveStarCount: 0,
    mostProfitableServiceName: null,
  };

  const ratePct =
    conv.chatToBookingRate <= 1
      ? conv.chatToBookingRate * 100
      : conv.chatToBookingRate;

  const avgPerJob =
    fin.jobsCompletedCount > 0
      ? Math.round(fin.totalEarnedNio / fin.jobsCompletedCount)
      : 0;
  const totalJobs = fin.jobsCompletedCount + fin.jobsCancelledCount;
  const completionRate =
    totalJobs > 0 ? Math.round((fin.jobsCompletedCount / totalJobs) * 100) : 0;
  const acceptanceRate =
    conv.offersSentCount > 0
      ? Math.round((conv.offersAcceptedCount / conv.offersSentCount) * 100)
      : 0;
  const chatToOffer =
    conv.chatsOpenedCount > 0
      ? Math.round((conv.offersSentCount / conv.chatsOpenedCount) * 100)
      : 0;
  const offerToAccepted =
    conv.offersSentCount > 0
      ? Math.round((conv.offersAcceptedCount / conv.offersSentCount) * 100)
      : 0;

  const trend: TrendPoint[] = (proData?.professionalMonthlyTrend ?? []).map(
    (m: {
      year: number;
      month: number;
      earnedNio: number;
      jobsCompletedCount: number;
    }) => ({
      label: `${MONTHS_SHORT[(m.month - 1) % 12]} ${String(m.year).slice(2)}`,
      value: m.earnedNio,
      jobs: m.jobsCompletedCount,
    }),
  );

  // Desglose por mes: reservas completadas agrupadas (más reciente primero).
  const completedBookings: BreakdownBooking[] = (
    bookingsData?.bookings?.data ?? []
  ).filter((b: { status: BookingStatus }) => b.status === BookingStatus.Completed);
  const breakdownMap = new Map<string, MonthBreakdown>();
  completedBookings.forEach((b) => {
    const d = new Date(b.scheduledAt);
    const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
    const raw = d.toLocaleDateString("es-NI", { month: "long", year: "numeric" });
    const label = raw.charAt(0).toUpperCase() + raw.slice(1);
    const entry =
      breakdownMap.get(key) ??
      ({ key, label, total: 0, count: 0, bookings: [] } as MonthBreakdown);
    entry.total += b.totalPrice ?? 0;
    entry.count += 1;
    entry.bookings.push(b);
    breakdownMap.set(key, entry);
  });
  const monthlyBreakdown = [...breakdownMap.values()].sort((a, b) =>
    b.key.localeCompare(a.key),
  );

  // Calidad de reseñas.
  const fiveStarPct =
    rep.totalReviewsCount > 0
      ? Math.round((rep.fiveStarCount / rep.totalReviewsCount) * 100)
      : 0;
  const mostProfitableService: string | null =
    rep.mostProfitableServiceName ?? null;

  // Insights accionables (trato de usted).
  const insights: Insight[] = [];
  if (conv.chatsOpenedCount > 0 && chatToOffer < 50) {
    insights.push({
      tone: "warn",
      text: `Solo el ${chatToOffer}% de sus chats reciben una oferta. Responda rápido y proponga un precio para cerrar más.`,
    });
  }
  if (conv.offersSentCount > 0 && offerToAccepted < 50) {
    insights.push({
      tone: "warn",
      text: `Solo el ${offerToAccepted}% de sus ofertas se aceptan. Revise sus precios frente a la competencia.`,
    });
  }
  if (totalJobs > 0 && completionRate < 80) {
    insights.push({
      tone: "warn",
      text: `Su tasa de finalización es ${completionRate}%. Complete los trabajos que acepta para mejorar su reputación.`,
    });
  }
  if (rep.totalReviewsCount > 0 && rep.avgRating < 4.5) {
    insights.push({
      tone: "warn",
      text: `Su calificación es ${rep.avgRating.toFixed(1)}★. Cuide la experiencia y la puntualidad para subirla.`,
    });
  }
  if (rep.totalReviewsCount >= 5 && rep.avgRating >= 4.7) {
    insights.push({
      tone: "good",
      text: `¡Excelente reputación! ${rep.avgRating.toFixed(1)}★ en ${rep.totalReviewsCount} reseñas.`,
    });
  }
  if (insights.length === 0) {
    insights.push({
      tone: "good",
      text: "Va bien. Siga atendiendo a tiempo y cuidando sus reseñas.",
    });
  }

  return {
    user,
    hasActiveSubscription,
    authLoading,
    fin,
    conv,
    rep,
    ratePct,
    avgPerJob,
    completionRate,
    acceptanceRate,
    chatToOffer,
    offerToAccepted,
    trend,
    fiveStarPct,
    mostProfitableService,
    insights,
    monthlyBreakdown,
    // Nuevas métricas
    adv,
    ratingDistribution: adv.ratingDistribution,
    repeatClientRate: adv.repeatClientRate,
    repeatClientsCount: adv.repeatClientsCount,
    totalClientsCount: adv.totalClientsCount,
    serviceBreakdown: adv.serviceBreakdown,
    favoritesCount: adv.favoritesCount,
    advFollowersCount: adv.followersCount,
    lastWorkCompletedAt: fin.lastWorkCompletedAt ?? null,
    lastNegotiationAt: conv.lastNegotiationAt ?? null,
    // Vistas (perfil/servicios)
    viewSummary,
    profileViewers,
    refreshing,
    onRefresh,
  };
};
