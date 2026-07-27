import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppHeader from "@/components/layout/app-header";
import { useRouter } from "expo-router";
import { Clock, ChevronRight, Hourglass, CalendarCheck } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { BOOKING_STATUS_FILTERS } from "@/utils/data";
import { getInitials, shortDate, timeLabel } from "@/utils/utils";
import StatusBadge, { STATUS_LABEL } from "@/components/ui/status-badge";
import Loader from "@/components/ui/loader";
import { useBookings } from "@/components/professional/use-bookings";

/** Gestor de reservas (port de `components/professional/bookings-manager.tsx`). */
const BookingsManager: React.FC = () => {
  const router = useRouter();
  const { loading, bookings, counts, visible, activeBooking, filter, setFilter } =
    useBookings();

  const Header = (
    <View className="gap-3 pb-1">
      <View>
        <Text className="font-display text-3xl text-ink">Reservas</Text>
        <Text className="mt-1 font-sans text-base text-ink/70">
          Gestione los trabajos que lo han contratado.
        </Text>
      </View>

      {/* Aviso: trabajo en curso (solo uno a la vez) */}
      {activeBooking ? (
        <Pressable
          onPress={() =>
            router.push(`/professional/bookings/${activeBooking.uuid}`)
          }
          className="flex-row items-center gap-3 rounded-2xl border border-coral/50 bg-coral/10 p-3.5 active:opacity-90"
        >
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-ink">
            <Hourglass color="#ff6a4c" size={20} />
          </View>
          <View className="min-w-0 flex-1">
            <Text className="font-sans text-sm font-bold text-ink" numberOfLines={1}>
              Trabajo en curso:{" "}
              {activeBooking.service?.title ?? activeBooking.title}
            </Text>
            <Text className="font-sans text-xs text-ink/60">
              {STATUS_LABEL(activeBooking.status)} · Termínalo para iniciar otro.
            </Text>
          </View>
          <Text className="font-sans text-sm font-bold text-ink">Ver →</Text>
        </Pressable>
      ) : null}

      <FlatList
        horizontal
        data={BOOKING_STATUS_FILTERS}
        keyExtractor={(t) => t.value}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => {
          const active = filter === item.value;
          const count = counts[item.value] ?? 0;
          return (
            <Pressable
              onPress={() => setFilter(item.value)}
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
                {count}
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
      <AppHeader basePath="/professional" />
      <FlatList
        data={visible}
        keyExtractor={(b) => b.uuid}
        ListHeaderComponent={Header}
        contentContainerStyle={{ padding: 20, gap: 12 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="mt-6 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
            <View className="h-14 w-14 items-center justify-center rounded-2xl bg-mist">
              <CalendarCheck color="#1e1b2e66" size={28} />
            </View>
            <Text className="mt-4 font-sans font-bold text-ink">
              {filter === "ALL"
                ? "Aún no tiene reservas"
                : "Sin reservas en este estado"}
            </Text>
            <Text className="mt-1 text-center font-sans text-sm text-ink/60">
              Cuando un cliente lo contrate, sus reservas aparecerán aquí.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/professional/bookings/${item.uuid}`)}
            className="rounded-3xl border border-ink/10 bg-white p-4 active:opacity-90"
          >
            <View className="flex-row items-center gap-3">
              <View className="h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-ink">
                {item.client.pictureProfile ? (
                  <Image source={item.client.pictureProfile} style={{ width: 48, height: 48 }} />
                ) : (
                  <Text className="font-display text-base text-white">
                    {getInitials(item.client.firstname, item.client.lastname)}
                  </Text>
                )}
              </View>
              <View className="flex-1">
                <Text className="font-sans font-bold text-ink" numberOfLines={1}>
                  {item.service?.title ?? item.title}
                </Text>
                <Text className="font-sans text-sm text-ink/60" numberOfLines={1}>
                  {item.client.firstname} {item.client.lastname}
                </Text>
              </View>
              <ChevronRight color="#1e1b2e66" size={18} />
            </View>
            <View className="mt-3 flex-row items-center justify-between border-t border-ink/10 pt-3">
              <View className="flex-row items-center gap-1.5">
                <Clock color="#1e1b2e66" size={14} />
                <Text className="font-sans text-xs text-ink/60">
                  {shortDate(item.scheduledAt)}, {timeLabel(item.scheduledAt)}
                </Text>
              </View>
              <StatusBadge status={item.status} size="sm" />
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
};

export default BookingsManager;
