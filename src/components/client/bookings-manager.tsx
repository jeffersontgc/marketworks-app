import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppHeader from "@/components/layout/app-header";
import { useRouter } from "expo-router";
import {
  Clock,
  Star,
  CalendarCheck,
  KeyRound,
  MapPin,
} from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { BookingStatus } from "@/graphql/enums";
import { CLIENT_BOOKING_FILTERS, PIN_BOOKING_STATUSES } from "@/utils/data";
import { formatCordoba, getInitials, weekdayShortDate, timeLabel } from "@/utils/utils";
import StatusBadge from "@/components/ui/status-badge";
import Button from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import ServicePhoto from "@/components/ui/service-photo";
import Check from "@/components/ui/check";
import {
  useClientBookings,
  type ClientBookingRow,
} from "@/components/client/use-client-bookings";

const bookingHint = (b: ClientBookingRow) => {
  if (PIN_BOOKING_STATUSES.has(b.status))
    return { icon: KeyRound, text: "PIN listo para iniciar" };
  if (b.status === BookingStatus.Completed && !b.review)
    return { icon: Star, text: "Califique su experiencia" };
  return null;
};

/** Lista de reservas del cliente (port de `components/client/client-bookings.tsx`). */
const BookingsManager: React.FC = () => {
  const router = useRouter();
  const { loading, bookings, counts, filtered, filter, setFilter, refetch, refreshing } =
    useClientBookings();

  const Header = (
    <View className="gap-3 pb-1">
      <View>
        <Text className="font-display text-3xl text-ink">Mis reservas</Text>
        <Text className="mt-1 font-sans text-base text-ink/70">
          Siga el estado de los servicios que contrató.
        </Text>
      </View>
      <FlatList
        horizontal
        data={CLIENT_BOOKING_FILTERS}
        keyExtractor={(t) => t.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => {
          const active = filter === item.key;
          return (
            <Pressable
              onPress={() => setFilter(item.key)}
              className={`flex-row items-center gap-1.5 rounded-full px-4 py-2 ${
                active ? "bg-ink" : "border border-ink/15 bg-white"
              }`}
            >
              <Text
                className={`font-sans text-sm font-medium ${
                  active ? "text-white" : "text-ink/70"
                }`}
              >
                {item.label}
              </Text>
              <Text
                className={`font-sans text-xs ${active ? "text-white/60" : "text-ink/40"}`}
              >
                {counts[item.key]}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );

  if (loading && bookings.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <View className="p-5">{Header}</View>
        <Loader label="Cargando sus reservas…" className="flex-1" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <AppHeader basePath="/client" />
      <FlatList
        data={filtered}
        keyExtractor={(b) => b.uuid}
        ListHeaderComponent={Header}
        onRefresh={() => refetch()}
        refreshing={refreshing}
        contentContainerStyle={{ padding: 20, gap: 12 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="mt-6 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
            <View className="h-14 w-14 items-center justify-center rounded-2xl bg-mist">
              <CalendarCheck color="#1e1b2e66" size={28} />
            </View>
            <Text className="mt-4 font-sans font-bold text-ink">
              {bookings.length === 0
                ? "Todavía no tiene reservas"
                : "No hay reservas en este filtro"}
            </Text>
            {bookings.length === 0 ? (
              <>
                <Text className="mt-1 text-center font-sans text-sm text-ink/60">
                  Explore profesionales y contacte a uno para empezar.
                </Text>
                <Button
                  className="mt-6"
                  onPress={() => router.push("/client/explore")}
                >
                  Explorar profesionales
                </Button>
              </>
            ) : null}
          </View>
        }
        renderItem={({ item }) => {
          const pro = item.professional;
          const hint = bookingHint(item);
          return (
            <Pressable
              onPress={() => router.push(`/client/bookings/${item.uuid}`)}
              className="overflow-hidden rounded-3xl border border-ink/10 bg-white active:opacity-90"
            >
              {/* Banner del servicio (16:9) + estado sobrepuesto */}
              <View
                className="relative w-full overflow-hidden"
                style={{ aspectRatio: 16 / 9 }}
              >
                <ServicePhoto uri={item.service?.photo} fill />
                <View className="absolute right-3 top-3">
                  <StatusBadge status={item.status} size="sm" />
                </View>
              </View>

              {/* Información */}
              <View className="p-4">
                <Text className="font-sans font-bold text-ink" numberOfLines={1}>
                  {item.service?.title ?? item.title}
                </Text>

                {/* Profesional contratado */}
                <View className="mt-1.5 flex-row items-center gap-2">
                  <View className="h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-ink">
                    {pro.pictureProfile ? (
                      <Image
                        source={pro.pictureProfile}
                        style={{ width: 28, height: 28 }}
                      />
                    ) : (
                      <Text className="font-display text-[11px] text-white">
                        {getInitials(pro.firstname, pro.lastname)}
                      </Text>
                    )}
                  </View>
                  <Text
                    className="shrink font-sans text-sm text-ink/60"
                    numberOfLines={1}
                  >
                    {pro.firstname} {pro.lastname}
                  </Text>
                  <Check verified={pro.isVerified} size="sm" />
                  {pro.reviewsCount ? (
                    <View className="flex-row items-center gap-0.5">
                      <Star color="#ff6a4c" fill="#ff6a4c" size={12} />
                      <Text className="font-sans text-xs text-ink/50">
                        {pro.rating?.toFixed(1)}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View className="mt-3 flex-row flex-wrap items-center gap-x-4 gap-y-1">
                  <View className="flex-row items-center gap-1">
                    <Clock color="#1e1b2e66" size={14} />
                    <Text className="font-sans text-xs capitalize text-ink/55">
                      {weekdayShortDate(item.scheduledAt)}, {timeLabel(item.scheduledAt)}
                    </Text>
                  </View>
                  {item.address ? (
                    <View className="min-w-0 flex-row items-center gap-1">
                      <MapPin color="#1e1b2e66" size={14} />
                      <Text
                        className="font-sans text-xs text-ink/55"
                        numberOfLines={1}
                        style={{ maxWidth: 160 }}
                      >
                        {item.address}
                      </Text>
                    </View>
                  ) : null}
                  {item.totalPrice != null ? (
                    <Text className="font-sans text-xs font-medium text-ink/70">
                      {formatCordoba(item.totalPrice)}
                    </Text>
                  ) : null}
                </View>

                {hint ? (
                  <View className="mt-3 flex-row items-center gap-1.5 self-start rounded-full bg-coral/10 px-2.5 py-1">
                    <hint.icon color="#ff6a4c" size={14} />
                    <Text className="font-sans text-xs font-bold text-coral">
                      {hint.text}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
};

export default BookingsManager;
