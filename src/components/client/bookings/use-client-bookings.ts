import React from "react";
import { useQuery, NetworkStatus } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { CLIENT_BOOKINGS, CLIENT_BOOKING_COUNTS } from "@/utils/querys";
import { CLIENT_BOOKING_FILTERS, type ClientBookingFilter } from "@/utils/data";
import type { BookingCounts, ClientBookingsData } from "./types";

const BOOKINGS_PAGE_SIZE = 10;
const EMPTY_COUNTS: BookingCounts = { all: 0, active: 0, completed: 0, cancelled: 0 };

const getFilterStatuses = (filter: ClientBookingFilter) =>
  CLIENT_BOOKING_FILTERS.find((option) => option.key === filter)?.statuses ?? null;

/**
 * "Mis reservas": el backend filtra por estado, ordena (en curso primero) y
 * pagina; los conteos de cada filtro salen de `myBookingCounts` (todo el
 * historial, no solo lo cargado).
 */
export const useClientBookings = () => {
  const { user } = useAuth();
  const [filter, setFilter] = React.useState<ClientBookingFilter>("all");
  const clientUuid = user?.uuid ?? "";

  const { data, loading, error, refetch, fetchMore, networkStatus } =
    useQuery<ClientBookingsData>(CLIENT_BOOKINGS, {
      variables: {
        clientUuid,
        statuses: getFilterStatuses(filter),
        page: 1,
        take: BOOKINGS_PAGE_SIZE,
      },
      skip: !clientUuid,
      fetchPolicy: "cache-and-network",
      notifyOnNetworkStatusChange: true,
    });

  const { data: countsData, refetch: refetchCounts } = useQuery<{
    myBookingCounts: BookingCounts;
  }>(CLIENT_BOOKING_COUNTS, { skip: !clientUuid, fetchPolicy: "cache-and-network" });

  const nextPage = data?.bookings?.nextPage ?? null;
  const isLoadingMore = networkStatus === NetworkStatus.fetchMore;
  const isRefreshing = networkStatus === NetworkStatus.refetch;

  const loadMore = React.useCallback(() => {
    if (nextPage == null || loading) return;
    void fetchMore({
      variables: { page: nextPage },
      updateQuery: (previous, { fetchMoreResult }) => {
        if (!fetchMoreResult) return previous;
        return {
          bookings: {
            ...fetchMoreResult.bookings,
            data: [...(previous.bookings?.data ?? []), ...(fetchMoreResult.bookings?.data ?? [])],
          },
        };
      },
    });
  }, [nextPage, loading, fetchMore]);

  const refresh = React.useCallback(
    () => Promise.all([refetch(), refetchCounts()]),
    [refetch, refetchCounts],
  );

  const bookings = data?.bookings?.data ?? [];

  return {
    filter,
    setFilter,
    bookings,
    counts: countsData?.myBookingCounts ?? EMPTY_COUNTS,
    // Sin datos del filtro actual todavía (carga inicial o cambio de filtro).
    isLoading: loading && !data,
    isRefreshing,
    isLoadingMore,
    hasMore: nextPage != null,
    error,
    loadMore,
    refresh,
  };
};
