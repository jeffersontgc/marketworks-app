import { useQuery } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useProfessional } from "@/context/professional";
import { BASIC_ANALYTICS, PRO_ANALYTICS } from "@/utils/querys";
import { MONTHS_SHORT } from "@/utils/data";

export interface TrendPoint {
  label: string;
  value: number;
}

/** Lógica de estadísticas del profesional: queries básicas/Pro y métricas derivadas. */
export const useAnalytics = () => {
  const { user, loading: authLoading } = useAuth();
  const { hasActiveSubscription } = useProfessional();

  const { data } = useQuery(BASIC_ANALYTICS, {
    variables: { uuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });

  const { data: proData } = useQuery(PRO_ANALYTICS, {
    variables: { uuid: user?.uuid ?? "" },
    skip: !user?.uuid || !hasActiveSubscription,
    fetchPolicy: "cache-and-network",
  });

  const fin = data?.professionalFinancials?.[0] ?? {
    totalEarnedNio: 0,
    totalEarnedUsd: 0,
    monthlyCompletedJobsCount: 0,
    jobsCompletedCount: 0,
    jobsCancelledCount: 0,
  };
  const conv = proData?.professionalConversions?.[0] ?? {
    chatsOpenedCount: 0,
    offersSentCount: 0,
    offersAcceptedCount: 0,
    offersRejectedCount: 0,
    chatToBookingRate: 0,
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
    }),
  );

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
  };
};
