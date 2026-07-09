import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppHeader from "@/components/layout/app-header";
import { useRouter } from "expo-router";
import {
  CalendarCheck,
  CheckCircle2,
  Star,
  Search,
  Wallet,
  PlayCircle,
  Clock,
  ChevronRight,
  Bell,
  MessageSquare,
  KeyRound,
  MapPin,
  ArrowRight,
  type LucideIcon,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { BookingStatus } from "@/graphql/enums";
import {
  BOOKING_TIMELINE_STEPS,
  PIN_BOOKING_STATUSES,
  NOTIFICATION_ICONS,
  NOTIFICATION_FALLBACK_ICON,
} from "@/utils/data";
import {
  formatCordoba,
  getInitials,
  weekdayLongDate,
  timeLabel,
  shortDate,
  relativeTime,
  clientNotifHref,
} from "@/utils/utils";
import Button from "@/components/ui/button";
import StatusBadge from "@/components/ui/status-badge";
import Check from "@/components/ui/check";
import Loader from "@/components/ui/loader";
import {
  useClientDashboard,
  type ClientBooking,
} from "@/components/client/use-client-dashboard";

const Avatar: React.FC<{
  src?: string | null;
  f: string;
  l: string;
  size?: number;
}> = ({ src, f, l, size = 56 }) => (
  <View
    className="items-center justify-center overflow-hidden rounded-2xl bg-ink"
    style={{ width: size, height: size }}
  >
    {src ? (
      <Image source={src} style={{ width: size, height: size }} />
    ) : (
      <Text className="font-display text-base text-white">
        {getInitials(f, l) || "?"}
      </Text>
    )}
  </View>
);

const MiniTimeline: React.FC<{ status: BookingStatus }> = ({ status }) => {
  const idx = BOOKING_TIMELINE_STEPS.findIndex((s) => s.status === status);
  return (
    <View className="flex-row items-start">
      {BOOKING_TIMELINE_STEPS.map((s, i) => {
        const done = i <= idx;
        return (
          <React.Fragment key={s.status}>
            <View className="items-center" style={{ width: 52 }}>
              <View
                className={`h-2.5 w-2.5 rounded-full ${done ? "bg-coral" : "bg-ink/15"}`}
              />
              <Text
                className={`mt-1 text-center text-[10px] font-medium ${
                  i === idx ? "text-coral" : "text-ink/40"
                }`}
              >
                {s.label}
              </Text>
            </View>
            {i < BOOKING_TIMELINE_STEPS.length - 1 ? (
              <View
                className={`mt-1 h-0.5 flex-1 ${i < idx ? "bg-coral" : "bg-ink/15"}`}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </View>
  );
};

const StatCard: React.FC<{
  icon: LucideIcon;
  label: string;
  value: string;
  dark?: boolean;
}> = ({ icon: Icon, label, value, dark }) => (
  <View
    className={`flex-1 rounded-3xl border p-4 ${
      dark ? "border-ink bg-ink" : "border-ink/10 bg-white"
    }`}
  >
    <View
      className={`h-9 w-9 items-center justify-center rounded-xl ${
        dark ? "bg-coral" : "bg-mist"
      }`}
    >
      <Icon color={dark ? "#ffffff" : "#1e1b2e"} size={18} />
    </View>
    <Text className={`mt-3 font-display text-2xl ${dark ? "text-white" : "text-ink"}`}>
      {value}
    </Text>
    <Text className={`mt-1 text-xs ${dark ? "text-white/60" : "text-ink/55"}`}>
      {label}
    </Text>
  </View>
);

const BookingRow: React.FC<{ b: ClientBooking; onPress: () => void }> = ({
  b,
  onPress,
}) => (
  <Pressable
    onPress={onPress}
    className="flex-row items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3 active:opacity-90"
  >
    <Avatar
      src={b.professional.pictureProfile}
      f={b.professional.firstname}
      l={b.professional.lastname}
      size={44}
    />
    <View className="flex-1">
      <Text className="font-sans text-sm font-bold text-ink" numberOfLines={1}>
        {b.service?.title ?? b.title}
      </Text>
      <View className="mt-0.5 flex-row items-center gap-1">
        <Clock color="#1e1b2e73" size={12} />
        <Text className="font-sans text-xs text-ink/55">
          {shortDate(b.scheduledAt)}, {timeLabel(b.scheduledAt)}
        </Text>
      </View>
    </View>
    <StatusBadge status={b.status} size="sm" />
  </Pressable>
);

/** Card de una reserva de hoy (tira horizontal). La activa va resaltada. */
const TodayCard: React.FC<{ b: ClientBooking; onPress: () => void }> = ({
  b,
  onPress,
}) => {
  const active =
    b.status === BookingStatus.InProgress ||
    b.status === BookingStatus.OnTheWay;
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
        <Avatar
          src={b.professional.pictureProfile}
          f={b.professional.firstname}
          l={b.professional.lastname}
          size={26}
        />
        <Text
          className={`flex-1 font-sans text-sm ${active ? "text-white/80" : "text-ink/70"}`}
          numberOfLines={1}
        >
          {b.professional.firstname} {b.professional.lastname}
        </Text>
        <Check verified={!!b.professional.isVerified} size="sm" />
      </View>
      <Text
        className={`mt-4 font-display text-2xl ${active ? "text-coral" : "text-ink"}`}
      >
        {b.totalPrice != null ? formatCordoba(b.totalPrice) : "A convenir"}
      </Text>
    </Pressable>
  );
};

const QuickLink: React.FC<{
  icon: LucideIcon;
  label: string;
  desc: string;
  badge?: number;
  onPress: () => void;
}> = ({ icon: Icon, label, desc, badge, onPress }) => (
  <Pressable
    onPress={onPress}
    className="relative flex-1 gap-3 rounded-3xl border border-ink/10 bg-white p-5 active:opacity-90"
  >
    <View className="h-10 w-10 items-center justify-center rounded-xl bg-mist">
      <Icon color="#1e1b2e" size={20} />
    </View>
    <View>
      <Text className="font-sans font-bold text-ink">{label}</Text>
      <Text className="mt-0.5 font-sans text-xs text-ink/55">{desc}</Text>
    </View>
    {badge && badge > 0 ? (
      <View className="absolute right-4 top-4 h-6 min-w-6 items-center justify-center rounded-full bg-coral px-1.5">
        <Text className="font-sans text-xs font-bold text-white">
          {badge > 9 ? "9+" : badge}
        </Text>
      </View>
    ) : null}
  </Pressable>
);

/** Panel del cliente (port de `components/client/client-dashboard.tsx`). */
const ClientDashboard: React.FC = () => {
  const router = useRouter();
  const {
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
    unreadMessages,
    unreadNotifications,
  } = useClientDashboard();

  if (loading && bookings.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <Loader label="Cargando su panel…" className="flex-1" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <AppHeader basePath="/client" />
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-5">
        {/* Encabezado */}
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1">
            <Text className="font-sans text-base text-ink/60">Hola,</Text>
            <Text className="font-display text-3xl text-ink">
              {user?.firstname} {user?.lastname}
            </Text>
            <Text className="mt-1 font-sans text-base text-ink/70">
              Encuentre y contrate profesionales de confianza cerca de usted.
            </Text>
          </View>
          <Button onPress={() => router.push("/client/explore")}>
            <Search color="#ffffff" size={18} />
            <Text className="font-sans text-base font-bold text-white">Buscar</Text>
          </Button>
        </View>

        {/* HERO */}
        {hero ? (
          <View
            className={`overflow-hidden rounded-3xl border p-6 ${
              inProgress ? "border-coral/40 bg-coral/5" : "border-ink/10 bg-white"
            }`}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-1.5">
                {inProgress ? <PlayCircle color="#ff6a4c" size={16} /> : null}
                <Text
                  className={`font-sans text-sm font-bold uppercase ${
                    inProgress ? "text-coral" : "text-ink/50"
                  }`}
                >
                  {inProgress ? "Servicio en progreso" : "Próxima reserva"}
                </Text>
              </View>
              <StatusBadge status={hero.status} size="sm" />
            </View>

            <View className="mt-4 flex-row items-center gap-3">
              <Avatar
                src={hero.professional.pictureProfile}
                f={hero.professional.firstname}
                l={hero.professional.lastname}
              />
              <View className="flex-1">
                <Text className="font-display text-xl text-ink">
                  {hero.service?.title ?? hero.title}
                </Text>
                <View className="mt-0.5 flex-row items-center gap-1.5">
                  <Text className="font-sans text-sm text-ink/65">
                    {hero.professional.firstname} {hero.professional.lastname}
                  </Text>
                  <Check verified={!!hero.professional.isVerified} size="sm" />
                </View>
              </View>
            </View>

            {/* meta */}
            <View className="mt-4 flex-row flex-wrap items-center gap-x-4 gap-y-2">
              <View className="flex-row items-center gap-1.5">
                <Clock color="#1e1b2e66" size={16} />
                <Text className="font-sans text-sm capitalize text-ink/70">
                  {weekdayLongDate(hero.scheduledAt)}, {timeLabel(hero.scheduledAt)}
                </Text>
              </View>
              {inProgress && hero.startedAt ? (
                <View className="flex-row items-center gap-1.5">
                  <PlayCircle color="#ff6a4c" size={16} />
                  <Text className="font-sans text-sm font-medium text-coral">
                    Iniciado {timeLabel(hero.startedAt)}
                  </Text>
                </View>
              ) : null}
              {hero.address ? (
                <View className="flex-row items-center gap-1.5">
                  <MapPin color="#1e1b2e66" size={16} />
                  <Text
                    className="font-sans text-sm text-ink/70"
                    numberOfLines={1}
                    style={{ maxWidth: 220 }}
                  >
                    {hero.address}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* PIN */}
            {PIN_BOOKING_STATUSES.has(hero.status) && hero.startPin ? (
              <View className="mt-4 flex-row items-center gap-3 rounded-2xl border border-coral/30 bg-white px-4 py-3">
                <KeyRound color="#ff6a4c" size={20} />
                <View>
                  <Text className="font-sans text-xs text-ink/55">
                    PIN para iniciar el servicio
                  </Text>
                  <Text className="font-display text-lg tracking-[0.3em] text-ink">
                    {hero.startPin}
                  </Text>
                </View>
              </View>
            ) : null}

            {/* timeline */}
            <View className="mt-6">
              <MiniTimeline status={hero.status} />
            </View>

            {/* acciones */}
            <View className="mt-6 flex-row gap-3">
              <Button
                className="flex-1"
                onPress={() => router.push(`/client/bookings/${hero.uuid}`)}
              >
                <Text className="font-sans text-base font-bold text-white">
                  Ver detalle
                </Text>
                <ArrowRight color="#ffffff" size={16} />
              </Button>
              {hero.conversation?.uuid ? (
                <Button
                  variant="secondary"
                  onPress={() =>
                    router.push(`/client/messages/${hero.conversation!.uuid}`)
                  }
                >
                  <MessageSquare color="#1e1b2e" size={18} />
                  <Text className="font-sans text-base font-bold text-ink">
                    Abrir chat
                  </Text>
                </Button>
              ) : null}
            </View>
          </View>
        ) : (
          <View className="rounded-3xl bg-ink p-6">
            <View className="self-start rounded-lg bg-coral px-3 py-1">
              <Text className="font-sans text-sm text-white">Empiece aquí</Text>
            </View>
            <Text className="mt-3 font-display text-2xl text-white">
              ¿Qué necesita resolver hoy?
            </Text>
            <Text className="mt-2 font-sans text-sm text-white/70">
              Explore profesionales verificados por oficio y ubicación, negocie
              por chat y contrate sin sustos.
            </Text>
            <Button
              variant="accent"
              className="mt-4 self-start"
              onPress={() => router.push("/client/explore")}
            >
              <Text className="font-sans text-base font-bold text-white">
                Explorar servicios
              </Text>
            </Button>
          </View>
        )}

        {/* Reservas de hoy (scroll horizontal) */}
        {todayBookings.length > 0 ? (
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="font-display text-lg text-ink">
                Reservas de hoy
              </Text>
              <Pressable
                onPress={() => router.push("/client/bookings")}
                className="flex-row items-center gap-1 active:opacity-70"
              >
                <Text className="font-sans-bold text-sm text-ink">Ver todas</Text>
                <ChevronRight color="#1e1b2e" size={16} />
              </Pressable>
            </View>
            <FlatList
              horizontal
              data={todayBookings}
              keyExtractor={(b) => b.uuid}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingVertical: 2, paddingRight: 4 }}
              renderItem={({ item }) => (
                <TodayCard
                  b={item}
                  onPress={() => router.push(`/client/bookings/${item.uuid}`)}
                />
              )}
            />
          </View>
        ) : null}

        {/* KPIs */}
        <View className="flex-row gap-3">
          <StatCard icon={CalendarCheck} label="Reservas activas" value={String(active.length)} dark />
          <StatCard icon={CheckCircle2} label="Completadas" value={String(completed.length)} />
        </View>
        <View className="flex-row gap-3">
          <StatCard icon={Wallet} label="Total invertido" value={formatCordoba(totalSpent)} />
          <StatCard icon={Star} label="Reseñas escritas" value={String(reviewsWritten)} />
        </View>

        {/* Reservas activas */}
        <View className="rounded-3xl border border-ink/10 bg-white p-5">
          <View className="flex-row items-center justify-between">
            <Text className="font-display text-lg text-ink">Reservas activas</Text>
            <Pressable
              onPress={() => router.push("/client/bookings")}
              className="flex-row items-center gap-1"
            >
              <Text className="font-sans text-sm font-bold text-ink">Ver todas</Text>
              <ChevronRight color="#1e1b2e" size={16} />
            </Pressable>
          </View>
          {activeList.length > 0 ? (
            <View className="mt-4 gap-2.5">
              {activeList.map((b) => (
                <BookingRow
                  key={b.uuid}
                  b={b}
                  onPress={() => router.push(`/client/bookings/${b.uuid}`)}
                />
              ))}
            </View>
          ) : (
            <Text className="mt-4 rounded-2xl border border-dashed border-ink/15 p-6 text-center font-sans text-sm text-ink/55">
              {hero ? "No tiene otras reservas activas." : "Todavía no tiene reservas activas."}
            </Text>
          )}
        </View>

        {/* Pendientes de reseña */}
        {pendingReview.length > 0 ? (
          <View className="rounded-3xl border border-ink/10 bg-white p-5">
            <View className="flex-row items-center gap-2">
              <Star color="#ff6a4c" size={16} />
              <Text className="font-display text-base text-ink">Pendientes de reseña</Text>
            </View>
            <Text className="mt-1 font-sans text-xs text-ink/55">
              Califique su experiencia y ayude a otros clientes.
            </Text>
            <View className="mt-3 gap-2">
              {pendingReview.slice(0, 3).map((b) => (
                <Pressable
                  key={b.uuid}
                  onPress={() => router.push(`/client/bookings/${b.uuid}`)}
                  className="flex-row items-center gap-3 rounded-2xl bg-mist p-3 active:opacity-80"
                >
                  <Avatar
                    src={b.professional.pictureProfile}
                    f={b.professional.firstname}
                    l={b.professional.lastname}
                    size={36}
                  />
                  <View className="flex-1">
                    <Text className="font-sans text-sm font-medium text-ink" numberOfLines={1}>
                      {b.service?.title ?? b.title}
                    </Text>
                    <Text className="font-sans text-xs text-ink/55" numberOfLines={1}>
                      {b.professional.firstname} {b.professional.lastname}
                    </Text>
                  </View>
                  <ChevronRight color="#1e1b2e66" size={16} />
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {/* Actividad reciente */}
        <View className="rounded-3xl border border-ink/10 bg-white p-5">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Bell color="#ff6a4c" size={16} />
              <Text className="font-display text-base text-ink">Actividad reciente</Text>
            </View>
            <Pressable onPress={() => router.push("/client/notifications")}>
              <Text className="font-sans text-sm font-bold text-ink">Ver todo</Text>
            </Pressable>
          </View>
          {notifications.length > 0 ? (
            <View className="mt-3 gap-1">
              {notifications.map((n) => {
                const Icon = NOTIFICATION_ICONS[n.type] ?? NOTIFICATION_FALLBACK_ICON;
                return (
                  <Pressable
                    key={n.uuid}
                    onPress={() => router.push(clientNotifHref(n.type, n.redirectUuid))}
                    className="flex-row items-center gap-3 py-2 active:opacity-80"
                  >
                    <View
                      className={`h-8 w-8 items-center justify-center rounded-xl ${
                        n.isRead ? "bg-mist" : "bg-coral"
                      }`}
                    >
                      <Icon color={n.isRead ? "#1e1b2e80" : "#ffffff"} size={16} />
                    </View>
                    <View className="flex-1">
                      <Text className="font-sans text-sm font-medium text-ink" numberOfLines={1}>
                        {n.title}
                      </Text>
                      <Text className="font-sans text-xs text-ink/55" numberOfLines={1}>
                        {n.description}
                      </Text>
                    </View>
                    <Text className="font-sans text-[11px] text-ink/40">
                      {relativeTime(n.createdAt)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <Text className="mt-3 text-center font-sans text-sm text-ink/50">
              Sin actividad por ahora.
            </Text>
          )}
        </View>

        {/* Accesos rápidos */}
        <View className="gap-3">
          <View className="flex-row gap-3">
            <QuickLink
              icon={Search}
              label="Explorar"
              desc="Busque profesionales"
              onPress={() => router.push("/client/explore")}
            />
            <QuickLink
              icon={CalendarCheck}
              label="Mis reservas"
              desc="Historial y estado"
              onPress={() => router.push("/client/bookings")}
            />
          </View>
          <View className="flex-row gap-3">
            <QuickLink
              icon={MessageSquare}
              label="Mensajes"
              desc="Sus conversaciones"
              badge={unreadMessages}
              onPress={() => router.push("/client/messages")}
            />
            <QuickLink
              icon={Bell}
              label="Notificaciones"
              desc="Novedades"
              badge={unreadNotifications}
              onPress={() => router.push("/client/notifications")}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ClientDashboard;
