import React from "react";
import { Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Navigation,
  Phone,
  MessageSquare,
  KeyRound,
  X,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable, TextInput } from "@/tw";
import { Image } from "@/tw/image";
import { BookingStatus } from "@/graphql/enums";
import { BOOKING_TIMELINE_STEPS } from "@/utils/data";
import {
  formatCordoba,
  getInitials,
  fullDateTime,
  whatsappLink,
} from "@/utils/utils";
import StatusBadge from "@/components/ui/status-badge";
import Loader from "@/components/ui/loader";
import Button from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import { useBookingDetail } from "@/components/professional/use-booking-detail";

/** Detalle de reserva del profesional (port de `components/professional/booking-detail.tsx`). */
const BookingDetail: React.FC = () => {
  const router = useRouter();
  const {
    booking,
    loading,
    status,
    isCancelled,
    currentStep,
    hasCoords,
    mapsQuery,
    updating,
    starting,
    pinOpen,
    setPinOpen,
    pin,
    setPin,
    changeStatus,
    handleStart,
  } = useBookingDetail();

  if (loading && !booking) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <Loader label="Cargando reserva…" className="flex-1" />
      </SafeAreaView>
    );
  }
  if (!booking) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <View className="flex-1 items-center justify-center p-6">
          <Text className="font-sans font-bold text-ink">Reserva no encontrada</Text>
        </View>
      </SafeAreaView>
    );
  }

  const client = booking.client;
  const svc = booking.service;

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-4">
        <Pressable
          onPress={() => router.back()}
          className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
        >
          <ArrowLeft color="#1e1b2e" size={18} />
          <Text className="font-sans text-sm font-bold text-ink">Reservas</Text>
        </Pressable>

        {/* Cliente */}
        <View className="rounded-3xl border border-ink/10 bg-white p-5">
          <View className="flex-row items-center gap-3">
            <View className="h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-ink">
              {client?.pictureProfile ? (
                <Image source={client.pictureProfile} style={{ width: 56, height: 56 }} />
              ) : (
                <Text className="font-display text-base text-white">
                  {getInitials(client?.firstname, client?.lastname)}
                </Text>
              )}
            </View>
            <View className="flex-1">
              <Text className="font-display text-lg text-ink" numberOfLines={1}>
                {svc?.title ?? booking.title}
              </Text>
              <Text className="mt-0.5 font-sans text-sm text-ink/60">
                {client?.firstname} {client?.lastname}
              </Text>
            </View>
            <StatusBadge status={status!} size="sm" />
          </View>

          {client?.phone ? (
            <View className="mt-4 flex-row gap-2 border-t border-ink/10 pt-4">
              <Pressable
                onPress={() => Linking.openURL(`tel:${client.phone}`)}
                className="flex-row items-center gap-2 rounded-full border border-ink/15 px-4 py-2 active:opacity-80"
              >
                <Phone color="#1e1b2e" size={16} />
                <Text className="font-sans text-sm font-medium text-ink">Llamar</Text>
              </Pressable>
              <Pressable
                onPress={() => Linking.openURL(whatsappLink(client.phone))}
                className="flex-row items-center gap-2 rounded-full px-4 py-2 active:opacity-80"
                style={{ backgroundColor: "#25D366" }}
              >
                <MessageSquare color="#ffffff" size={16} />
                <Text className="font-sans text-sm font-bold text-white">WhatsApp</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        {/* Timeline / cancelado */}
        {isCancelled ? (
          <View className="flex-row items-center gap-3 rounded-3xl bg-destructive/10 p-5">
            <X color="#dc2626" size={20} />
            <Text className="font-sans text-sm font-bold text-destructive">
              Esta reserva fue cancelada.
            </Text>
          </View>
        ) : (
          <View className="rounded-3xl border border-ink/10 bg-white p-5">
            <View className="flex-row items-start justify-between">
              {BOOKING_TIMELINE_STEPS.map((step, i) => {
                const done = i <= currentStep;
                const Icon = step.icon;
                return (
                  <View key={step.status} className="flex-1 items-center">
                    <View
                      className={`h-9 w-9 items-center justify-center rounded-full ${
                        done ? "bg-coral" : "bg-mist"
                      }`}
                    >
                      <Icon color={done ? "#ffffff" : "#1e1b2e66"} size={16} />
                    </View>
                    <Text
                      className={`mt-1.5 text-center font-sans text-[10px] font-medium ${
                        done ? "text-ink" : "text-ink/40"
                      }`}
                    >
                      {step.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Ubicación (el profesional SÍ la ve) */}
        {booking.address || hasCoords ? (
          <View className="rounded-3xl border border-ink/10 bg-white p-5">
            <View className="flex-row items-start gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-2xl bg-coral/10">
                <MapPin color="#ff6a4c" size={18} />
              </View>
              <View className="flex-1">
                <Text className="font-sans text-xs font-bold uppercase tracking-wide text-ink/45">
                  Ubicación del servicio
                </Text>
                <Text className="mt-1 font-sans text-sm text-ink">
                  {booking.address ?? "Ubicación marcada en el mapa"}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() =>
                Linking.openURL(
                  `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`,
                )
              }
              className="mt-3 flex-row items-center justify-center gap-2 rounded-2xl bg-ink py-3 active:opacity-90"
            >
              <Navigation color="#ffffff" size={16} />
              <Text className="font-sans text-sm font-bold text-white">Cómo llegar</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Servicio + Pago */}
        <View className="flex-row gap-3">
          <View className="flex-1 rounded-3xl border border-ink/10 bg-white p-5">
            <Text className="font-sans text-xs font-bold uppercase tracking-wide text-ink/45">
              Servicio
            </Text>
            <Text className="mt-2 font-sans font-bold text-ink">
              {svc?.title ?? booking.title}
            </Text>
          </View>
          <View className="flex-1 rounded-3xl border border-ink/10 bg-white p-5">
            <Text className="font-sans text-xs font-bold uppercase tracking-wide text-ink/45">
              Pago
            </Text>
            <Text className="mt-2 font-display text-2xl text-ink">
              {booking.totalPrice != null
                ? formatCordoba(booking.totalPrice)
                : "A convenir"}
            </Text>
          </View>
        </View>

        {/* Fecha */}
        <View className="rounded-3xl border border-ink/10 bg-white p-5">
          <Text className="font-sans text-xs font-bold uppercase tracking-wide text-ink/45">
            Fecha y hora
          </Text>
          <View className="mt-3 flex-row items-center gap-2.5">
            <Clock color="#1e1b2e66" size={16} />
            <Text className="font-sans text-sm capitalize text-ink/75">
              {fullDateTime(booking.scheduledAt)}
            </Text>
          </View>
        </View>

        {/* Detalle del trabajo */}
        {booking.description ? (
          <View className="rounded-3xl border border-ink/10 bg-white p-5">
            <Text className="font-sans text-xs font-bold uppercase tracking-wide text-ink/45">
              Detalle del trabajo
            </Text>
            <Text className="mt-2 font-sans text-sm leading-relaxed text-ink/75">
              {booking.description}
            </Text>
          </View>
        ) : null}

        {/* Acciones según estado */}
        <View className="gap-3">
          {status === BookingStatus.Pending ? (
            <>
              <Button
                fullWidth
                loading={updating}
                onPress={() => changeStatus(BookingStatus.Accepted)}
              >
                Aceptar solicitud
              </Button>
              <Button
                variant="secondary"
                fullWidth
                onPress={() => changeStatus(BookingStatus.Cancelled)}
              >
                Rechazar
              </Button>
            </>
          ) : null}

          {status === BookingStatus.Accepted ? (
            <Button
              fullWidth
              loading={updating}
              onPress={() => changeStatus(BookingStatus.OnTheWay)}
            >
              Voy en camino
            </Button>
          ) : null}

          {status === BookingStatus.OnTheWay ? (
            <Button fullWidth onPress={() => setPinOpen(true)}>
              <KeyRound color="#ffffff" size={18} />
              <Text className="font-sans text-base font-bold text-white">
                Iniciar trabajo (PIN)
              </Text>
            </Button>
          ) : null}

          {status === BookingStatus.InProgress ? (
            <Button
              variant="accent"
              fullWidth
              loading={updating}
              onPress={() => changeStatus(BookingStatus.Completed)}
            >
              Completar trabajo
            </Button>
          ) : null}

          {booking.conversation?.uuid ? (
            <Button
              variant="secondary"
              onPress={() =>
                router.push(`/professional/messages/${booking.conversation.uuid}`)
              }
            >
              <MessageSquare color="#1e1b2e" size={18} />
              <Text className="font-sans text-base font-bold text-ink">Abrir chat</Text>
            </Button>
          ) : null}
        </View>
      </ScrollView>

      {/* Modal PIN */}
      <Modal open={pinOpen} onClose={() => setPinOpen(false)} title="Iniciar trabajo">
        <Text className="font-sans text-sm text-ink/70">
          Pedile al cliente el PIN de inicio e ingresalo para comenzar.
        </Text>
        <TextInput
          value={pin}
          onChangeText={setPin}
          keyboardType="number-pad"
          maxLength={6}
          autoFocus
          textAlign="center"
          textAlignVertical="center"
          className="mt-4 h-16 rounded-2xl border-2 border-ink/15 bg-white px-4 text-center font-display text-3xl tracking-[0.25em] text-ink"
        />
        <Button
          className="mt-4"
          fullWidth
          loading={starting}
          loadingText="Verificando…"
          onPress={handleStart}
        >
          Verificar e iniciar
        </Button>
      </Modal>
    </SafeAreaView>
  );
};

export default BookingDetail;
