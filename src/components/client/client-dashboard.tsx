import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  CalendarCheck,
  CheckCircle2,
  Star,
  Search,
  Wallet,
  ChevronRight,
  Bell,
  MessageSquare,
} from "lucide-react-native";
import { useMutation } from "@apollo/client";
import { ScrollView, View, Text, Pressable } from "@/tw";
import { useToast } from "@/context/toast";
import { SEND_TEST_PUSH } from "@/utils/querys";
import { NOTIFICATION_ICONS, NOTIFICATION_FALLBACK_ICON } from "@/utils/data";
import { formatCordoba, relativeTime, clientNotifHref } from "@/utils/utils";
import Button from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import AppHeader from "@/components/layout/app-header";
import Avatar from "@/components/client/dashboard/avatar";
import StatCard from "@/components/client/dashboard/stat-card";
import BookingRow from "@/components/client/dashboard/booking-row";
import TodayCard from "@/components/client/dashboard/today-card";
import QuickLink from "@/components/client/dashboard/quick-link";
import HeroCard from "@/components/client/dashboard/hero-card";
import PopularServiceCard from "@/components/client/explore/popular-service-card";
import { useFavorites } from "@/components/client/use-favorites";
import { useClientDashboard } from "@/components/client/use-client-dashboard";

/** Panel del cliente: hero, reservas de hoy, KPIs, actividad y accesos rápidos. */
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
    favoriteServices,
  } = useClientDashboard();
  const toast = useToast();
  // Sincronizado con los corazones: desmarcar oculta la card al instante.
  const { isServiceFavorite } = useFavorites();
  const visibleFavorites = favoriteServices.filter((s: { uuid: string }) =>
    isServiceFavorite(s.uuid),
  );
  const [sendTestPush] = useMutation(SEND_TEST_PUSH);

  /**
   * Dispara una push REAL desde el backend (Expo Push API) al propio
   * dispositivo — idéntica a la de una promo, incluida la imagen. Requiere el
   * build con expo-notifications y el token push registrado.
   */
  const sendTestNotification = async () => {
    try {
      const { data } = await sendTestPush({
        variables: { userUuid: user?.uuid ?? "" },
      });
      const res = data?.sendTestPush;
      if (res?.status === "ok") {
        toast.success("Push enviada. Llega en unos segundos a la bandeja.");
      } else {
        toast.warning(
          res?.message ?? "No hay token push registrado en este dispositivo.",
        );
      }
    } catch {
      toast.error("No se pudo enviar la notificación de prueba.");
    }
  };

  if (loading && bookings.length === 0) {
    return (
      <SafeAreaView
        className="flex-1 bg-cloud"
        style={{ flex: 1 }}
        edges={["top"]}
      >
        <Loader label="Cargando su panel…" className="flex-1" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      className="flex-1 bg-cloud"
      style={{ flex: 1 }}
      edges={["top"]}
    >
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
        </View>

        {/* HERO: en progreso / próxima reserva, o estado vacío */}
        {hero ? (
          <HeroCard
            hero={hero}
            inProgress={!!inProgress}
            onDetail={() => router.push(`/client/bookings/${hero.uuid}`)}
            onOpenChat={() =>
              router.push(`/client/messages/${hero.conversation!.uuid}`)
            }
          />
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
                <Text className="font-sans-bold text-sm text-ink">
                  Ver todas
                </Text>
                <ChevronRight color="#1e1b2e" size={16} />
              </Pressable>
            </View>
            <FlatList
              horizontal
              data={todayBookings}
              keyExtractor={(b) => b.uuid}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                gap: 12,
                paddingVertical: 2,
                paddingRight: 4,
              }}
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
          <StatCard
            icon={CalendarCheck}
            label="Reservas activas"
            value={String(active.length)}
            dark
          />
          <StatCard
            icon={CheckCircle2}
            label="Completadas"
            value={String(completed.length)}
          />
        </View>
        <View className="flex-row gap-3">
          <StatCard
            icon={Wallet}
            label="Total invertido"
            value={formatCordoba(totalSpent)}
          />
          <StatCard
            icon={Star}
            label="Reseñas escritas"
            value={String(reviewsWritten)}
          />
        </View>

        {/* Reservas activas */}
        <View className="rounded-3xl border border-ink/10 bg-white p-5">
          <View className="flex-row items-center justify-between">
            <Text className="font-display text-lg text-ink">
              Reservas activas
            </Text>
            <Pressable
              onPress={() => router.push("/client/bookings")}
              className="flex-row items-center gap-1"
            >
              <Text className="font-sans text-sm font-bold text-ink">
                Ver todas
              </Text>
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
              {hero
                ? "No tiene otras reservas activas."
                : "Todavía no tiene reservas activas."}
            </Text>
          )}
        </View>

        {/* Pendientes de reseña */}
        {pendingReview.length > 0 ? (
          <View className="rounded-3xl border border-ink/10 bg-white p-5">
            <View className="flex-row items-center gap-2">
              <Star color="#ff6a4c" size={16} />
              <Text className="font-display text-base text-ink">
                Pendientes de reseña
              </Text>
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
                    <Text
                      className="font-sans text-sm font-medium text-ink"
                      numberOfLines={1}
                    >
                      {b.service?.title ?? b.title}
                    </Text>
                    <Text
                      className="font-sans text-xs text-ink/55"
                      numberOfLines={1}
                    >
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
              <Text className="font-display text-base text-ink">
                Actividad reciente
              </Text>
            </View>
            <Pressable onPress={() => router.push("/client/notifications")}>
              <Text className="font-sans text-sm font-bold text-ink">
                Ver todo
              </Text>
            </Pressable>
          </View>
          {notifications.length > 0 ? (
            <View className="mt-3 gap-1">
              {notifications.map((n) => {
                const Icon =
                  NOTIFICATION_ICONS[n.type] ?? NOTIFICATION_FALLBACK_ICON;
                return (
                  <Pressable
                    key={n.uuid}
                    onPress={() =>
                      router.push(
                        clientNotifHref(n.type, n.redirectUuid) as never,
                      )
                    }
                    className="flex-row items-center gap-3 py-2 active:opacity-80"
                  >
                    <View
                      className={`h-8 w-8 items-center justify-center rounded-xl ${
                        n.isRead ? "bg-mist" : "bg-coral"
                      }`}
                    >
                      <Icon
                        color={n.isRead ? "#1e1b2e80" : "#ffffff"}
                        size={16}
                      />
                    </View>
                    <View className="flex-1">
                      <Text
                        className="font-sans text-sm font-medium text-ink"
                        numberOfLines={1}
                      >
                        {n.title}
                      </Text>
                      <Text
                        className="font-sans text-xs text-ink/55"
                        numberOfLines={1}
                      >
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

        {/* Sus favoritos (acceso rápido) */}
        {visibleFavorites.length > 0 ? (
          <View className="gap-2.5">
            <View className="flex-row items-center justify-between">
              <Text className="font-display text-lg text-ink">Sus favoritos</Text>
              <Pressable
                onPress={() => router.push("/client/profile/favorites")}
                className="active:opacity-70"
              >
                <Text className="font-sans-bold text-sm text-coral">
                  Ver todos
                </Text>
              </Pressable>
            </View>
            <FlatList
              horizontal
              data={visibleFavorites}
              keyExtractor={(s: any) => s.uuid}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12 }}
              renderItem={({ item }) => (
                <PopularServiceCard
                  service={item}
                  onPress={(uuid) => router.push(`/client/explore/${uuid}`)}
                />
              )}
            />
          </View>
        ) : null}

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

        {/* Prueba de notificación (temporal, para QA visual del push) */}
        <Button variant="secondary" fullWidth onPress={sendTestNotification}>
          <Bell color="#1e1b2e" size={18} />
          <Text className="font-sans text-base font-bold text-ink">
            Probar notificación
          </Text>
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ClientDashboard;
