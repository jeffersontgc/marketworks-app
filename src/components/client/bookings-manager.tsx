import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { View, Text } from "@/tw";
import AppHeader from "@/components/layout/app-header";
import Loader from "@/components/ui/loader";
import ErrorState from "@/components/ui/error-state";
import ListFooter from "@/components/ui/list-footer";
import { friendlyError } from "@/lib/errors";
import { useClientBookings } from "@/components/client/bookings/use-client-bookings";
import BookingCard from "@/components/client/bookings/booking-card";
import BookingFilterChips from "@/components/client/bookings/booking-filter-chips";
import BookingsEmptyState from "@/components/client/bookings/bookings-empty-state";
import NextBookingCard from "@/components/client/bookings/next-booking-card";
import { getNextBooking } from "@/components/client/bookings/bookings.helpers";
import { OPEN_REVIEW_PARAM } from "@/components/client/bookings/detail/use-auto-open-review";
import type { ClientBookingRow } from "@/components/client/bookings/types";

const extractBookingKey = (booking: ClientBookingRow) => booking.uuid;
/** Filtros en los que se destaca la próxima reserva (en Completadas/Canceladas no hay). */
const FILTERS_WITH_NEXT_BOOKING = new Set(["all", "active"]);

/** "Mis reservas" del cliente: filtros, lista paginada y pull-to-refresh. */
const BookingsManager: React.FC = () => {
  const router = useRouter();
  const {
    filter,
    setFilter,
    bookings,
    counts,
    isLoading,
    isRefreshing,
    isLoadingMore,
    hasMore,
    error,
    loadMore,
    refresh,
  } = useClientBookings();

  // La próxima reserva va destacada arriba y no se repite en la lista.
  const nextBooking = FILTERS_WITH_NEXT_BOOKING.has(filter) ? getNextBooking(bookings) : null;
  const listedBookings = React.useMemo(
    () => (nextBooking ? bookings.filter((booking) => booking.uuid !== nextBooking.uuid) : bookings),
    [bookings, nextBooking],
  );

  const handleOpenChat = React.useCallback(
    (conversationUuid: string) => router.push(`/client/messages/${conversationUuid}`),
    [router],
  );
  const handleOpenBooking = React.useCallback(
    (uuid: string) => router.push(`/client/bookings/${uuid}`),
    [router],
  );
  const handleRateBooking = React.useCallback(
    (uuid: string) => router.push(`/client/bookings/${uuid}?${OPEN_REVIEW_PARAM}=1`),
    [router],
  );
  const renderBooking = React.useCallback(
    ({ item }: { item: ClientBookingRow }) => (
      <BookingCard booking={item} onPress={handleOpenBooking} onRate={handleRateBooking} />
    ),
    [handleOpenBooking, handleRateBooking],
  );

  const listEmpty = () => {
    if (isLoading) return <Loader label="Cargando sus reservas…" />;
    // La única reserva es la destacada: la lista vacía no significa "sin reservas".
    if (nextBooking) return null;
    if (error) {
      return (
        <ErrorState
          className="mt-6"
          message={friendlyError(error, "No se pudieron cargar sus reservas.")}
          onRetry={() => void refresh()}
        />
      );
    }
    return (
      <BookingsEmptyState
        hasNoBookings={counts.all === 0}
        onExplore={() => router.push("/client/explore")}
      />
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <AppHeader basePath="/client" />
      <FlatList
        data={listedBookings}
        keyExtractor={extractBookingKey}
        renderItem={renderBooking}
        ListHeaderComponent={
          <View className="gap-3 pb-1">
            <View>
              <Text className="font-display text-3xl text-ink">Mis reservas</Text>
              <Text className="mt-1 font-sans text-base text-ink/70">
                Siga el estado de los servicios que contrató.
              </Text>
            </View>
            <BookingFilterChips active={filter} counts={counts} onChange={setFilter} />
            {nextBooking ? (
              <NextBookingCard
                booking={nextBooking}
                onOpenDetail={handleOpenBooking}
                onOpenChat={handleOpenChat}
              />
            ) : null}
          </View>
        }
        ListEmptyComponent={listEmpty()}
        ListFooterComponent={
          <ListFooter
            loadingMore={isLoadingMore}
            end={!isLoadingMore && !hasMore && bookings.length > 0}
          />
        }
        onRefresh={() => void refresh()}
        refreshing={isRefreshing}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        contentContainerStyle={{ padding: 20, gap: 10 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default BookingsManager;
