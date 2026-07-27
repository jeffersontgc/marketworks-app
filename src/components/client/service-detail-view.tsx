import React from "react";
import { Platform } from "react-native";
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
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  ArrowLeft,
  Star,
  Calendar,
  Clock,
  MessageSquare,
  MapPinned,
  ShieldCheck,
  Award,
  Home,
  Siren,
  Languages as LanguagesIcon,
  type LucideIcon,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { WEEK_DAYS } from "@/utils/data";
import {
  formatPrice,
  formatCordoba,
  getInitials,
  renderAttrValue,
  weekdayLongDate,
  dayMonthYear,
  type AttrValue,
} from "@/utils/utils";
import Check from "@/components/ui/check";
import ServicePhoto from "@/components/ui/service-photo";
import Loader from "@/components/ui/loader";
import Button from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import Combobox from "@/components/ui/combobox";
import { useServiceDetail } from "@/components/client/use-service-detail";
import { useRegisterView } from "@/hook/useRegisterView";
import FavoriteHeart from "@/components/client/favorite-heart";
import { useFavorites } from "@/components/client/use-favorites";

const StatBadge: React.FC<{ icon: LucideIcon; children: React.ReactNode }> = ({
  icon: Icon,
  children,
}) => (
  <View className="flex-row items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5">
    <Icon color="#ff6a4c" size={16} />
    <Text className="font-sans text-sm font-medium text-ink">{children}</Text>
  </View>
);

const Stars: React.FC<{ rating: number }> = ({ rating }) => (
  <View className="flex-row gap-0.5">
    {[1, 2, 3, 4, 5].map((i) => (
      <Star
        key={i}
        color="#ff6a4c"
        fill={i <= rating ? "#ff6a4c" : "transparent"}
        size={13}
      />
    ))}
  </View>
);

interface ReviewItemData {
  uuid: string;
  rating: number;
  comment?: string | null;
  replyText?: string | null;
  createdAt: string;
  client: { firstname: string; lastname: string; pictureProfile?: string | null };
  booking?: { service?: { title: string } | null } | null;
}

/** Detalle de servicio del cliente (port de `components/client/service-detail-view.tsx`). */
const ServiceDetailView: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {
    router,
    loading,
    service,
    pro,
    reviews,
    tab,
    setTab,
    contactOpen,
    setContactOpen,
    date,
    setDate,
    showPicker,
    setShowPicker,
    addressUuid,
    setAddressUuid,
    addresses,
    addressOptions,
    contacting,
    experience,
    aDomicilio,
    garantia,
    emergencias,
    languages,
    detailValues,
    enabledDays,
    coverages,
    nationwide,
    locationLabel,
    openContact,
    handleContact,
  } = useServiceDetail();

  // Métrica: registra la vista del servicio (una vez, silenciosa).
  useRegisterView({ type: "SERVICE", serviceUuid: service?.uuid });
  const { isServiceFavorite, toggleService } = useFavorites();

  if (loading && !service) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <Loader label="Cargando servicio…" className="flex-1" />
      </SafeAreaView>
    );
  }
  if (!service) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <View className="flex-1 items-center justify-center p-6">
          <Text className="font-sans font-bold text-ink">Servicio no encontrado</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-cloud" style={{ flex: 1 }}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-28"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero: foto del servicio con desvanecido hacia el fondo */}
        <View className="relative w-full" style={{ height: 260 }}>
          <ServicePhoto uri={service.photo} fill />
          <Svg
            pointerEvents="none"
            width="100%"
            height="100%"
            style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
          >
            <Defs>
              <SvgLinearGradient id="svcHeroFade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#f4f2f7" stopOpacity="0" />
                <Stop offset="0.45" stopColor="#f4f2f7" stopOpacity="0" />
                <Stop offset="1" stopColor="#f4f2f7" stopOpacity="1" />
              </SvgLinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#svcHeroFade)" />
          </Svg>
          <Pressable
            onPress={() => router.push("/client/explore")}
            style={{ top: insets.top + 8 }}
            className="absolute left-4 h-10 w-10 items-center justify-center rounded-full bg-white/90 active:opacity-80"
          >
            <ArrowLeft color="#1e1b2e" size={20} />
          </Pressable>
          <View className="absolute right-4" style={{ top: insets.top + 8 }}>
            <FavoriteHeart
              overlay
              size={20}
              active={isServiceFavorite(service.uuid)}
              onPress={() => toggleService(service.uuid)}
            />
          </View>
        </View>

        {/* Contenido (se solapa levemente con el desvanecido) */}
        <View className="-mt-10 gap-4 px-5">
        {/* Encabezado profesional */}
        <View className="rounded-3xl border border-ink/10 bg-white p-6">
          <View className="flex-row items-center gap-4">
            <Pressable
              onPress={() => router.push(`/client/professional/${pro?.uuid}`)}
              className="h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-ink active:opacity-80"
            >
              {pro?.pictureProfile ? (
                <Image source={pro.pictureProfile} style={{ width: 64, height: 64 }} />
              ) : (
                <Text className="font-display text-lg text-white">
                  {getInitials(pro?.firstname, pro?.lastname) || "?"}
                </Text>
              )}
            </Pressable>
            <View className="flex-1">
              <Pressable
                onPress={() => router.push(`/client/professional/${pro?.uuid}`)}
                className="flex-row items-center gap-1.5 active:opacity-80"
              >
                <Text className="font-display text-2xl text-ink" numberOfLines={1}>
                  {pro?.firstname} {pro?.lastname}
                </Text>
                <Check verified={!!pro?.isVerified} size="sm" />
              </Pressable>
              <View className="mt-1 flex-row flex-wrap items-center gap-1">
                <Text className="font-sans text-sm text-ink/65">
                  {service.work?.name ?? service.title}
                </Text>
                {locationLabel ? (
                  <View className="flex-row items-center gap-0.5">
                    <Text className="font-sans text-sm text-ink/65"> · </Text>
                    <MapPinned color="#1e1b2e73" size={13} />
                    <Text className="font-sans text-sm text-ink/65">{locationLabel}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          {/* Stats rápidas */}
          <View className="mt-5 flex-row flex-wrap gap-2">
            {pro?.reviewsCount > 0 ? (
              <StatBadge icon={Star}>
                {Number(pro.rating).toFixed(1)} · {pro.reviewsCount}{" "}
                {pro.reviewsCount === 1 ? "reseña" : "reseñas"}
              </StatBadge>
            ) : null}
            {pro?.isVerified ? <StatBadge icon={ShieldCheck}>Verificado</StatBadge> : null}
            {experience != null ? (
              <StatBadge icon={Award}>{experience} años de experiencia</StatBadge>
            ) : null}
            {aDomicilio ? <StatBadge icon={Home}>A domicilio</StatBadge> : null}
            {emergencias ? <StatBadge icon={Siren}>Atiende emergencias</StatBadge> : null}
            {garantia ? <StatBadge icon={ShieldCheck}>Con garantía</StatBadge> : null}
            {languages.length > 0 ? (
              <StatBadge icon={LanguagesIcon}>
                {pro?.isBilingual ? "Bilingüe · " : ""}
                {languages.join(", ")}
              </StatBadge>
            ) : null}
          </View>
        </View>

        {/* Tabs */}
        <View className="flex-row rounded-2xl bg-mist p-1">
          {(["info", "reviews"] as const).map((t) => (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              className={`flex-1 items-center rounded-xl py-2.5 ${
                tab === t ? "bg-white" : ""
              }`}
            >
              <Text
                className={`font-sans text-sm font-bold ${
                  tab === t ? "text-ink" : "text-ink/50"
                }`}
              >
                {t === "info"
                  ? "Información"
                  : `Reseñas${pro?.reviewsCount ? ` (${pro.reviewsCount})` : ""}`}
              </Text>
            </Pressable>
          ))}
        </View>

        {tab === "info" ? (
          <View className="gap-4">
            {pro?.description ? (
              <View className="rounded-3xl border border-ink/10 bg-white p-5">
                <Text className="font-sans font-bold text-ink">Sobre el profesional</Text>
                <Text className="mt-2 font-sans text-sm leading-relaxed text-ink/70">
                  {pro.description}
                </Text>
              </View>
            ) : null}

            <View className="rounded-3xl border border-ink/10 bg-white p-5">
              <Text className="font-sans font-bold text-ink">{service.title}</Text>
              {service.description ? (
                <Text className="mt-2 font-sans text-sm leading-relaxed text-ink/70">
                  {service.description}
                </Text>
              ) : null}
            </View>

            {detailValues.length > 0 ? (
              <View className="rounded-3xl border border-ink/10 bg-white p-5">
                <Text className="font-sans font-bold text-ink">
                  Especialidad y detalles
                </Text>
                <View className="mt-3 gap-3">
                  {detailValues.map((v: AttrValue) => (
                    <View key={v.attributeKey}>
                      <Text className="font-sans text-xs font-bold uppercase tracking-wide text-ink/45">
                        {v.attribute?.label ?? v.attributeKey}
                      </Text>
                      <Text className="mt-1 font-sans text-sm font-medium text-ink">
                        {renderAttrValue(v)}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {coverages.length > 0 ? (
              <View className="rounded-3xl border border-ink/10 bg-white p-5">
                <View className="flex-row items-center gap-2">
                  <MapPinned color="#1e1b2e80" size={16} />
                  <Text className="font-sans font-bold text-ink">Zonas de cobertura</Text>
                </View>
                <View className="mt-3 flex-row flex-wrap gap-2">
                  {nationwide ? (
                    <View className="rounded-full bg-mist px-3 py-1">
                      <Text className="font-sans text-sm text-ink/70">
                        Cobertura nacional
                      </Text>
                    </View>
                  ) : (
                    coverages.map((c: { uuid: string; label?: string | null }) => (
                      <View key={c.uuid} className="rounded-full bg-mist px-3 py-1">
                        <Text className="font-sans text-sm text-ink/70">
                          {c.label || "Zona"}
                        </Text>
                      </View>
                    ))
                  )}
                </View>
              </View>
            ) : null}

            {enabledDays.length > 0 ? (
              <View className="rounded-3xl border border-ink/10 bg-white p-5">
                <View className="flex-row items-center gap-2">
                  <Clock color="#1e1b2e80" size={16} />
                  <Text className="font-sans font-bold text-ink">Horario de atención</Text>
                </View>
                <View className="mt-3 gap-2">
                  {enabledDays.map(
                    (d: {
                      dayOfWeek: string;
                      startTime?: string | null;
                      endTime?: string | null;
                    }) => (
                      <View
                        key={d.dayOfWeek}
                        className="flex-row items-center justify-between border-b border-ink/5 pb-2"
                      >
                        <Text className="font-sans text-sm text-ink/70">
                          {WEEK_DAYS.find((w) => w.value === d.dayOfWeek)?.label ??
                            d.dayOfWeek}
                        </Text>
                        <Text className="font-sans text-sm font-medium text-ink">
                          {d.startTime} – {d.endTime}
                        </Text>
                      </View>
                    ),
                  )}
                </View>
              </View>
            ) : null}
          </View>
        ) : (
          <View className="gap-3">
            {reviews.length === 0 ? (
              <View className="rounded-3xl border border-dashed border-ink/15 bg-white p-8">
                <Text className="text-center font-sans font-bold text-ink">
                  Aún no hay reseñas
                </Text>
                <Text className="mt-1 text-center font-sans text-sm text-ink/60">
                  Este profesional todavía no recibió reseñas.
                </Text>
              </View>
            ) : (
              reviews.map((r: ReviewItemData) => (
                <View
                  key={r.uuid}
                  className="rounded-3xl border border-ink/10 bg-white p-5"
                >
                  <View className="flex-row items-center gap-3">
                    <View className="h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-mist">
                      {r.client.pictureProfile ? (
                        <Image source={r.client.pictureProfile} style={{ width: 40, height: 40 }} />
                      ) : (
                        <Text className="font-sans text-xs font-bold text-ink/50">
                          {getInitials(r.client.firstname, r.client.lastname) || "?"}
                        </Text>
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="font-sans font-bold text-ink" numberOfLines={1}>
                        {r.client.firstname} {r.client.lastname}
                      </Text>
                      <View className="mt-0.5 flex-row items-center gap-2">
                        <Stars rating={r.rating} />
                        <Text className="font-sans text-xs text-ink/45">
                          {dayMonthYear(r.createdAt)}
                        </Text>
                      </View>
                    </View>
                  </View>
                  {r.booking?.service?.title ? (
                    <Text className="mt-2 font-sans text-xs text-ink/45">
                      Servicio: {r.booking.service.title}
                    </Text>
                  ) : null}
                  {r.comment ? (
                    <Text className="mt-2 font-sans text-sm leading-relaxed text-ink/75">
                      {r.comment}
                    </Text>
                  ) : null}
                  {r.replyText ? (
                    <View className="mt-3 rounded-2xl bg-mist p-3">
                      <Text className="font-sans text-xs font-bold text-ink/60">
                        Respuesta del profesional
                      </Text>
                      <Text className="mt-1 font-sans text-sm text-ink/75">
                        {r.replyText}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ))
            )}
          </View>
        )}
        </View>
      </ScrollView>

      {/* CTA fijo: precio (con promo si aplica) + contactar */}
      <View className="absolute bottom-0 left-0 right-0 flex-row items-center justify-between gap-4 border-t border-ink/10 bg-white px-5 pb-6 pt-3">
        {service.promoActive &&
        service.basePrice != null &&
        service.effectivePrice != null ? (
          <View>
            <View className="flex-row items-center gap-2">
              <Text className="font-sans text-xs text-ink/45 line-through">
                {formatCordoba(service.basePrice)}
              </Text>
              <View className="rounded-full bg-coral px-2 py-0.5">
                <Text className="font-sans-bold text-[10px] text-white">
                  -{Math.round((1 - service.effectivePrice / service.basePrice) * 100)}%
                </Text>
              </View>
            </View>
            <Text className="font-display text-xl text-coral">
              {formatCordoba(service.effectivePrice)}
            </Text>
          </View>
        ) : (
          <View>
            <Text className="font-sans text-xs text-ink/45">Desde</Text>
            <Text className="font-display text-xl text-ink">
              {formatPrice(service)}
            </Text>
          </View>
        )}

        <Button onPress={openContact}>
          <MessageSquare color="#ffffff" size={18} />
          <Text className="font-sans text-base font-bold text-white">Contactar</Text>
        </Button>
      </View>

      {/* Modal contratar */}
      <Modal open={contactOpen} onClose={() => setContactOpen(false)} title="Solicitar contacto">
        <Text className="font-sans text-sm text-ink/65">
          Elija cuándo y dónde necesita el servicio. El precio final lo acuerda
          por chat.
        </Text>

        {addresses.length === 0 ? (
          <View className="mt-4 rounded-2xl bg-mist p-4">
            <Text className="font-sans text-sm text-ink/70">
              Necesita una dirección guardada para indicar dónde es el trabajo.
            </Text>
            <Button
              className="mt-3 self-start"
              onPress={() => {
                setContactOpen(false);
                router.push("/client/profile");
              }}
            >
              Agregar dirección
            </Button>
          </View>
        ) : (
          <View className="mt-4 gap-4">
            <Combobox
              label="Dirección"
              options={addressOptions}
              value={addressUuid}
              onChange={(v) => setAddressUuid(v as string)}
              placeholder="Elija una dirección"
            />
            <View>
              <Text className="mb-1.5 font-sans text-sm font-medium text-ink">
                Fecha y hora
              </Text>
              <Pressable
                onPress={() => setShowPicker(true)}
                className="min-h-[50px] flex-row items-center gap-2 rounded-2xl border border-ink/20 bg-white px-4"
              >
                <Calendar color="#1e1b2e80" size={18} />
                <Text className="font-sans text-base capitalize text-ink">
                  {weekdayLongDate(date.toISOString())}
                </Text>
              </Pressable>
              {showPicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  minimumDate={new Date()}
                  onChange={(_, d) => {
                    setShowPicker(Platform.OS === "ios");
                    if (d) setDate(d);
                  }}
                />
              )}
            </View>

            <Button
              fullWidth
              loading={contacting}
              loadingText="Conectando…"
              onPress={handleContact}
            >
              Solicitar y abrir chat
            </Button>
          </View>
        )}
      </Modal>
    </View>
  );
};

export default ServiceDetailView;
