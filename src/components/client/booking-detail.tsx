import React from "react";
import { Linking } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Rect,
} from "react-native-svg";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  KeyRound,
  Clock,
  Star,
  Flag,
  Phone,
  MessageSquare,
  MapPin,
  X,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable, TextInput } from "@/tw";
import { Image } from "@/tw/image";
import { BookingStatus } from "@/graphql/enums";
import {
  REPORT_REASONS,
  BOOKING_TIMELINE_STEPS,
  PIN_BOOKING_STATUSES,
  CANCELABLE_BOOKING_STATUSES,
  CONTACTABLE_BOOKING_STATUSES,
} from "@/utils/data";
import {
  formatCordoba,
  getInitials,
  fullDateTime,
  shortDateTime,
  whatsappLink,
} from "@/utils/utils";
import StatusBadge from "@/components/ui/status-badge";
import Check from "@/components/ui/check";
import ServicePhoto from "@/components/ui/service-photo";
import Loader from "@/components/ui/loader";
import Button from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import Combobox from "@/components/ui/combobox";
import { useClientBookingDetail } from "@/components/client/use-client-booking-detail";

/** Detalle de reserva del cliente (port de `components/client/client-booking-detail.tsx`). */
const BookingDetail: React.FC = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    loading,
    booking,
    pro,
    cancelling,
    reviewing,
    reporting,
    cancelOpen,
    setCancelOpen,
    reviewOpen,
    setReviewOpen,
    reportOpen,
    setReportOpen,
    rating,
    setRating,
    comment,
    setComment,
    reportReason,
    setReportReason,
    reportDesc,
    setReportDesc,
    handleCancel,
    handleReview,
    handleReport,
  } = useClientBookingDetail();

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

  const svc = booking.service;
  const status: BookingStatus = booking.status;
  const isCancelled = status === BookingStatus.Cancelled;
  const currentStep = BOOKING_TIMELINE_STEPS.findIndex((s) => s.status === status);
  const showPin = PIN_BOOKING_STATUSES.has(status) && booking.startPin;
  const location = [pro?.municipality?.name, pro?.city?.name]
    .filter(Boolean)
    .join(", ");

  return (
    <View className="flex-1 bg-cloud" style={{ flex: 1 }}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-6"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero: foto del servicio con desvanecido hacia el fondo */}
        <View className="relative w-full" style={{ height: 260 }}>
          <ServicePhoto uri={svc?.photo} fill />
          <Svg
            pointerEvents="none"
            width="100%"
            height="100%"
            style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
          >
            <Defs>
              <SvgLinearGradient id="heroFade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#f4f2f7" stopOpacity="0" />
                <Stop offset="0.45" stopColor="#f4f2f7" stopOpacity="0" />
                <Stop offset="1" stopColor="#f4f2f7" stopOpacity="1" />
              </SvgLinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#heroFade)" />
          </Svg>
          <Pressable
            onPress={() => router.back()}
            style={{ top: insets.top + 8 }}
            className="absolute left-4 h-10 w-10 items-center justify-center rounded-full bg-white/90 active:opacity-80"
          >
            <ArrowLeft color="#1e1b2e" size={20} />
          </Pressable>
        </View>

        {/* Contenido (se solapa levemente con el desvanecido) */}
        <View className="-mt-10 gap-4 px-5">
        {/* Profesional */}
        <View className="rounded-3xl border border-ink/10 bg-white p-5">
          <View className="flex-row items-center gap-3">
            <View className="h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-ink">
              {pro?.pictureProfile ? (
                <Image source={pro.pictureProfile} style={{ width: 56, height: 56 }} />
              ) : (
                <Text className="font-display text-base text-white">
                  {getInitials(pro?.firstname, pro?.lastname)}
                </Text>
              )}
            </View>
            <View className="flex-1">
              <Text className="font-display text-lg text-ink" numberOfLines={1}>
                {svc?.title ?? booking.title}
              </Text>
              <View className="mt-0.5 flex-row flex-wrap items-center gap-x-2 gap-y-0.5">
                <View className="flex-row items-center gap-1.5">
                  <Text className="font-sans text-sm text-ink/60">
                    {pro?.firstname} {pro?.lastname}
                  </Text>
                  <Check verified={!!pro?.isVerified} size="sm" />
                </View>
                {pro?.reviewsCount ? (
                  <View className="flex-row items-center gap-0.5">
                    <Star color="#ff6a4c" fill="#ff6a4c" size={13} />
                    <Text className="font-sans text-xs text-ink/60">
                      {pro.rating?.toFixed(1)} ({pro.reviewsCount})
                    </Text>
                  </View>
                ) : null}
              </View>
              {location ? (
                <View className="mt-0.5 flex-row items-center gap-1">
                  <MapPin color="#1e1b2e73" size={12} />
                  <Text className="font-sans text-xs text-ink/45">{location}</Text>
                </View>
              ) : null}
            </View>
            <StatusBadge status={status} size="sm" />
          </View>

          {CONTACTABLE_BOOKING_STATUSES.has(status) && pro?.phone ? (
            <View className="mt-4 flex-row gap-2 border-t border-ink/10 pt-4">
              <Pressable
                onPress={() => Linking.openURL(`tel:${pro.phone}`)}
                className="flex-row items-center gap-2 rounded-full border border-ink/15 px-4 py-2 active:opacity-80"
              >
                <Phone color="#1e1b2e" size={16} />
                <Text className="font-sans text-sm font-medium text-ink">
                  {pro.phone}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => Linking.openURL(whatsappLink(pro.phone))}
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

        {/* PIN */}
        {showPin ? (
          <View className="overflow-hidden rounded-3xl border border-coral/30 bg-white">
            <View className="flex-row items-center gap-2 bg-ink px-5 py-3">
              <KeyRound color="#ff6a4c" size={16} />
              <Text className="font-sans text-sm font-bold uppercase tracking-wide text-coral">
                PIN de inicio
              </Text>
            </View>
            <View className="items-center p-5">
              <View className="flex-row gap-2">
                {String(booking.startPin)
                  .split("")
                  .map((d: string, i: number) => (
                    <View
                      key={i}
                      className="h-14 w-11 items-center justify-center rounded-2xl border border-ink/15 bg-mist"
                    >
                      <Text className="font-display text-3xl text-ink">{d}</Text>
                    </View>
                  ))}
              </View>
              <Text className="mt-4 text-center font-sans text-sm text-ink/60">
                Déle este PIN al profesional cuando llegue para iniciar el trabajo.
              </Text>
            </View>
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
            {svc?.description || booking.description ? (
              <Text className="mt-1.5 font-sans text-sm leading-relaxed text-ink/65">
                {svc?.description ?? booking.description}
              </Text>
            ) : null}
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
            {svc?.priceType ? (
              <Text className="mt-0.5 font-sans text-sm text-ink/55">
                {svc.priceType}
              </Text>
            ) : null}
            <Text className="mt-2 font-sans text-xs text-ink/45">
              El precio final se acuerda por chat. Sin comisiones.
            </Text>
          </View>
        </View>

        {/* Fecha (sin dirección — solo para el profesional) */}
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
          {booking.createdAt || booking.startedAt ? (
            <View className="mt-4 flex-row flex-wrap gap-x-6 gap-y-2 border-t border-ink/10 pt-4">
              {booking.createdAt ? (
                <Text className="font-sans text-xs text-ink/50">
                  Solicitada: {shortDateTime(booking.createdAt)}
                </Text>
              ) : null}
              {booking.startedAt ? (
                <Text className="font-sans text-xs text-ink/50">
                  Iniciada: {shortDateTime(booking.startedAt)}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>

        {/* Reseña existente */}
        {booking.review ? (
          <View className="rounded-3xl border border-ink/10 bg-white p-5">
            <Text className="font-sans text-sm font-bold text-ink">Su reseña</Text>
            <View className="mt-2 flex-row gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  color="#ff6a4c"
                  fill={i <= booking.review.rating ? "#ff6a4c" : "transparent"}
                  size={16}
                />
              ))}
            </View>
            {booking.review.comment ? (
              <Text className="mt-2 font-sans text-sm text-ink/70">
                {booking.review.comment}
              </Text>
            ) : null}
            {booking.review.replyText ? (
              <View className="mt-3 rounded-2xl bg-mist p-3">
                <Text className="font-sans text-xs font-bold text-ink/60">
                  Respuesta del profesional
                </Text>
                <Text className="mt-1 font-sans text-sm text-ink/75">
                  {booking.review.replyText}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Acciones */}
        <View className="gap-3">
          {booking.conversation?.uuid ? (
            <Button
              onPress={() =>
                router.push(`/client/messages/${booking.conversation.uuid}`)
              }
            >
              <MessageSquare color="#ffffff" size={18} />
              <Text className="font-sans text-base font-bold text-white">Abrir chat</Text>
            </Button>
          ) : null}
          {status === BookingStatus.Completed && !booking.review ? (
            <Button variant="accent" onPress={() => setReviewOpen(true)}>
              <Star color="#ffffff" size={18} />
              <Text className="font-sans text-base font-bold text-white">Calificar</Text>
            </Button>
          ) : null}
          {CANCELABLE_BOOKING_STATUSES.has(status) ? (
            <Button variant="secondary" onPress={() => setCancelOpen(true)}>
              Cancelar reserva
            </Button>
          ) : null}
        </View>

        {/* Reportar */}
        <View className="flex-row items-center justify-between gap-3 rounded-3xl border border-ink/10 bg-white p-5">
          <View className="flex-1 flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-2xl bg-destructive/10">
              <Flag color="#dc2626" size={18} />
            </View>
            <View className="flex-1">
              <Text className="font-sans text-sm font-bold text-ink">
                ¿Tuvo un problema?
              </Text>
              <Text className="font-sans text-xs text-ink/55">
                Reporte al profesional y lo revisamos de forma confidencial.
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => setReportOpen(true)}
            className="rounded-full border border-destructive/30 px-4 py-2.5 active:opacity-80"
          >
            <Text className="font-sans text-sm font-bold text-destructive">Reportar</Text>
          </Pressable>
        </View>
        </View>
      </ScrollView>

      {/* Modal cancelar */}
      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancelar reserva">
        <Text className="font-sans text-sm text-ink/70">
          ¿Seguro que quiere cancelar esta reserva? No se puede deshacer.
        </Text>
        <View className="mt-5 gap-3">
          <Button fullWidth loading={cancelling} loadingText="Cancelando…" onPress={handleCancel}>
            Sí, cancelar
          </Button>
          <Button variant="secondary" fullWidth onPress={() => setCancelOpen(false)}>
            Volver
          </Button>
        </View>
      </Modal>

      {/* Modal reseña */}
      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title="Calificar al profesional">
        <Text className="font-sans text-sm text-ink/70">¿Cómo fue su experiencia?</Text>
        <View className="mt-3 flex-row gap-1.5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Pressable key={i} onPress={() => setRating(i)}>
              <Star
                color="#ff6a4c"
                fill={i <= rating ? "#ff6a4c" : "transparent"}
                size={32}
              />
            </Pressable>
          ))}
        </View>
        <TextInput
          multiline
          placeholder="Cuente cómo le fue (opcional)"
          placeholderTextColor="#1e1b2e66"
          value={comment}
          onChangeText={setComment}
          className="mt-4 min-h-[88px] rounded-2xl border border-ink/15 bg-white px-4 py-3 font-sans text-base text-ink"
          style={{ textAlignVertical: "top" }}
        />
        <Button
          className="mt-4"
          fullWidth
          loading={reviewing}
          loadingText="Enviando…"
          onPress={handleReview}
        >
          Enviar reseña
        </Button>
      </Modal>

      {/* Modal reporte */}
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Reportar al profesional">
        <Combobox
          label="Motivo"
          options={REPORT_REASONS}
          value={reportReason}
          onChange={(v) => setReportReason(v as string)}
          placeholder="Elija un motivo"
        />
        <TextInput
          multiline
          placeholder="Detalles (opcional)"
          placeholderTextColor="#1e1b2e66"
          value={reportDesc}
          onChangeText={setReportDesc}
          className="mt-4 min-h-[88px] rounded-2xl border border-ink/15 bg-white px-4 py-3 font-sans text-base text-ink"
          style={{ textAlignVertical: "top" }}
        />
        <Button
          className="mt-4"
          fullWidth
          loading={reporting}
          loadingText="Enviando…"
          onPress={handleReport}
        >
          Enviar reporte
        </Button>
      </Modal>
    </View>
  );
};

export default BookingDetail;
