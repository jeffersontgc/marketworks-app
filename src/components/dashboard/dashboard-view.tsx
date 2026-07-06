import React from "react";
import { FlatList, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  MapPin,
  User as UserIcon,
  Wallet,
  Briefcase,
  Hourglass,
  Inbox,
  Coins,
  Lock,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable } from "@/tw";
import { BookingStatus } from "@/graphql/enums";
import {
  formatCordoba,
  dayLabel,
  timeLabel,
  monthShort,
  dayNum,
} from "@/utils/utils";
import Button from "@/components/ui/button";
import StatusBadge from "@/components/ui/status-badge";
import Loader from "@/components/ui/loader";
import AppHeader from "@/components/layout/app-header";
import {
  useDashboard,
  type DashboardBooking,
} from "@/components/dashboard/use-dashboard";

const Kpi: React.FC<{
  icon: LucideIcon;
  label: string;
  value: string;
  highlight?: boolean;
}> = ({ icon: Icon, label, value, highlight }) => (
  <View
    className={`flex-1 rounded-3xl border p-4 ${
      highlight ? "border-ink bg-coral/15" : "border-ink/10 bg-white"
    }`}
  >
    <View className="h-9 w-9 items-center justify-center rounded-xl bg-ink">
      <Icon color="#ff6a4c" size={18} />
    </View>
    <Text className="mt-3 font-display text-2xl text-ink">{value}</Text>
    <Text className="mt-1 font-sans text-xs text-ink/60">{label}</Text>
  </View>
);

/** Card de un trabajo de hoy (scroll horizontal). El activo va resaltado. */
const TodayJobCard: React.FC<{ b: DashboardBooking; onPress: () => void }> = ({
  b,
  onPress,
}) => {
  const active =
    b.status === BookingStatus.OnTheWay ||
    b.status === BookingStatus.InProgress;
  return (
    <Pressable
      onPress={onPress}
      style={{ width: 260 }}
      className={`rounded-3xl p-5 active:opacity-90 ${
        active ? "bg-ink" : "border border-ink/10 bg-white"
      }`}
    >
      <View className="flex-row items-center justify-between">
        <StatusBadge status={b.status} size="sm" />
        <Text
          className={`font-sans-bold text-sm ${active ? "text-coral" : "text-ink/70"}`}
        >
          {timeLabel(b.scheduledAt)}
        </Text>
      </View>
      <Text
        className={`mt-4 font-sans-bold text-lg ${active ? "text-white" : "text-ink"}`}
        numberOfLines={1}
      >
        {b.service?.title ?? b.title}
      </Text>
      <View className="mt-2 flex-row items-center gap-2">
        <UserIcon color={active ? "#ffffffaa" : "#1e1b2e66"} size={15} />
        <Text
          className={`font-sans text-sm ${active ? "text-white/80" : "text-ink/70"}`}
          numberOfLines={1}
        >
          {b.client.firstname} {b.client.lastname}
        </Text>
      </View>
      {b.address ? (
        <View className="mt-1.5 flex-row items-center gap-2">
          <MapPin color={active ? "#ffffffaa" : "#1e1b2e66"} size={15} />
          <Text
            className={`flex-1 font-sans text-sm ${active ? "text-white/80" : "text-ink/70"}`}
            numberOfLines={1}
          >
            {b.address}
          </Text>
        </View>
      ) : null}
      <Text
        className={`mt-4 font-display text-2xl ${active ? "text-coral" : "text-ink"}`}
      >
        {b.totalPrice != null ? formatCordoba(b.totalPrice) : "A convenir"}
      </Text>
    </Pressable>
  );
};

/** Panel del profesional (port de `components/dashboard/dashboard-view.tsx`). */
const DashboardView: React.FC = () => {
  const router = useRouter();
  const {
    user,
    hasActiveSubscription,
    loading,
    bookings,
    pending,
    inProgress,
    agenda,
    todayBookings,
    pendingEarnings,
    earnedThisMonth,
    completedThisMonth,
    activeServices,
    refreshing,
    onRefresh,
  } = useDashboard();

  if (loading && bookings.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <AppHeader basePath="/professional" />
        <Loader label="Cargando tu panel…" className="flex-1" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <AppHeader basePath="/professional" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="p-5 gap-4"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#ff6a4c"
            colors={["#ff6a4c"]}
          />
        }
      >
        <View>
          <Text className="font-sans text-base text-ink/60">Hola,</Text>
          <Text className="font-display text-3xl text-ink">
            {user?.firstname} {user?.lastname}
          </Text>
          <Text className="mt-1 font-sans text-base text-ink/70">
            Esto es lo que necesitás atender hoy.
          </Text>
        </View>

        {/* Trabajos de hoy (scroll horizontal) */}
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Hourglass color="#ff6a4c" size={16} />
              <Text className="font-sans-bold text-sm uppercase text-coral">
                Trabajos de hoy
              </Text>
            </View>
            {todayBookings.length > 0 ? (
              <Pressable
                onPress={() => router.push("/professional/bookings")}
                className="active:opacity-70"
              >
                <Text className="font-sans-bold text-sm text-ink">Ver todas</Text>
              </Pressable>
            ) : null}
          </View>

          {todayBookings.length > 0 ? (
            <FlatList
              horizontal
              data={todayBookings}
              keyExtractor={(b) => b.uuid}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingVertical: 2, paddingRight: 4 }}
              renderItem={({ item }) => (
                <TodayJobCard
                  b={item}
                  onPress={() =>
                    router.push(`/professional/bookings/${item.uuid}`)
                  }
                />
              )}
            />
          ) : (
            <View className="rounded-3xl border border-dashed border-ink/15 bg-white p-6">
              <Text className="font-sans-bold text-ink">
                No tenés trabajos para hoy
              </Text>
              <Text className="mt-1 font-sans text-sm text-ink/60">
                Publicá o activá tus servicios para recibir nuevas reservas.
              </Text>
              <Button
                variant="secondary"
                className="mt-4 self-start"
                onPress={() => router.push("/professional/services")}
              >
                Ver mis servicios
              </Button>
            </View>
          )}
        </View>

        {/* Ingresos (Pro) / Mejorar a Pro (Free) */}
        {hasActiveSubscription ? (
          <View className="rounded-3xl bg-ink p-6">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-coral">
              <Coins color="#1e1b2e" size={24} />
            </View>
            <Text className="mt-4 font-sans text-sm font-bold uppercase text-coral">
              Tus ingresos
            </Text>
            <Text className="mt-3 font-display text-4xl text-coral">
              {formatCordoba(pendingEarnings)}
            </Text>
            <Text className="mt-1 font-sans text-sm text-white/70">
              Por cobrar de trabajos aceptados y en progreso
            </Text>
            <View className="mt-6 flex-row gap-3 border-t border-white/15 pt-5">
              <View className="flex-1">
                <Text className="font-display text-xl text-white">
                  {formatCordoba(earnedThisMonth)}
                </Text>
                <Text className="font-sans text-sm text-white/60">Cobrado este mes</Text>
              </View>
              <View className="flex-1">
                <Text className="font-display text-xl text-white">
                  {completedThisMonth.length}
                </Text>
                <Text className="font-sans text-sm text-white/60">Trabajos del mes</Text>
              </View>
            </View>
          </View>
        ) : (
          <View className="rounded-3xl bg-ink p-6">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-coral">
              <Lock color="#1e1b2e" size={24} />
            </View>
            <View className="mt-4 self-start rounded-lg bg-coral px-2.5 py-0.5">
              <Text className="font-sans text-xs font-medium text-ink">Plan Pro</Text>
            </View>
            <Text className="mt-2 font-display text-xl text-white">
              Tu resumen de ingresos
            </Text>
            <Text className="mt-1 font-sans text-sm text-white/70">
              Con Pro ves cuánto tenés por cobrar, lo cobrado del mes y tu agenda
              completa de un vistazo.
            </Text>
            <Button
              variant="accent"
              className="mt-6 self-start"
              onPress={() => router.push("/professional/subscription")}
            >
              Mejorar a Pro
            </Button>
          </View>
        )}

        {/* Agenda (Pro) */}
        {hasActiveSubscription ? (
          <View className="rounded-3xl border border-ink/10 bg-white p-5">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="font-display text-lg text-ink">Tu agenda</Text>
                <Text className="font-sans text-sm text-ink/55">
                  Próximos trabajos por atender
                </Text>
              </View>
              <Pressable onPress={() => router.push("/professional/bookings")}>
                <Text className="font-sans text-sm font-bold text-ink">Ver todas</Text>
              </Pressable>
            </View>
            {agenda.length > 0 ? (
              <View className="mt-4 gap-3">
                {agenda.slice(0, 5).map((b) => (
                  <Pressable
                    key={b.uuid}
                    onPress={() => router.push(`/professional/bookings/${b.uuid}`)}
                    className="flex-row items-center gap-3 rounded-2xl border border-ink/10 p-3 active:opacity-80"
                  >
                    <View className="h-14 w-14 items-center justify-center rounded-xl bg-mist">
                      <Text className="font-sans text-[10px] uppercase text-ink/50">
                        {monthShort(b.scheduledAt)}
                      </Text>
                      <Text className="font-display text-lg text-ink">
                        {dayNum(b.scheduledAt)}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text className="font-sans font-bold text-ink" numberOfLines={1}>
                        {b.service?.title ?? b.title}
                      </Text>
                      <Text className="mt-0.5 font-sans text-sm text-ink/60" numberOfLines={1}>
                        <Text className="capitalize">{dayLabel(b.scheduledAt)}</Text>,{" "}
                        {timeLabel(b.scheduledAt)} · {b.client.firstname}{" "}
                        {b.client.lastname}
                      </Text>
                    </View>
                    <StatusBadge status={b.status} size="sm" />
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text className="mt-4 font-sans text-sm text-ink/55">
                No tenés trabajos agendados por ahora.
              </Text>
            )}
          </View>
        ) : null}

        {/* KPIs */}
        <View className="flex-row gap-3">
          <Kpi
            icon={Inbox}
            label="Reservas por aceptar"
            value={String(pending.length)}
            highlight={pending.length > 0}
          />
          <Kpi icon={Hourglass} label="En progreso" value={String(inProgress.length)} />
        </View>
        <View className="flex-row gap-3">
          <Kpi icon={Wallet} label="Por cobrar" value={formatCordoba(pendingEarnings)} />
          <Kpi icon={Briefcase} label="Servicios activos" value={String(activeServices)} />
        </View>

        {/* Accesos rápidos */}
        <View className="gap-3">
          <Pressable
            onPress={() => router.push("/professional/bookings")}
            className="flex-row items-center justify-between rounded-3xl border border-ink/10 bg-white p-5 active:opacity-90"
          >
            <View className="flex-1">
              <Text className="font-sans font-bold text-ink">Gestioná tus reservas</Text>
              <Text className="mt-1 font-sans text-sm text-ink/65">
                Aceptá, actualizá y completá tus trabajos.
              </Text>
            </View>
            <View className="h-10 w-10 items-center justify-center rounded-full bg-coral">
              <ArrowUpRight color="#1e1b2e" size={20} />
            </View>
          </Pressable>
          <Pressable
            onPress={() =>
              router.push(
                hasActiveSubscription
                  ? "/professional/analytics"
                  : "/professional/profile",
              )
            }
            className="flex-row items-center justify-between rounded-3xl border border-ink/10 bg-white p-5 active:opacity-90"
          >
            <View className="flex-1">
              <Text className="font-sans font-bold text-ink">
                {hasActiveSubscription ? "Revisá tus estadísticas" : "Completá tu perfil"}
              </Text>
              <Text className="mt-1 font-sans text-sm text-ink/65">
                {hasActiveSubscription
                  ? "Mirá tu tendencia de ingresos y reputación."
                  : "Un perfil verificado consigue más clientes."}
              </Text>
            </View>
            <View className="h-10 w-10 items-center justify-center rounded-full bg-coral">
              <ArrowUpRight color="#1e1b2e" size={20} />
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DashboardView;
