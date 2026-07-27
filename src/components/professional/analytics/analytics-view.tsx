import React from "react";
import { Dimensions, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { PieChart, LineChart } from "react-native-gifted-charts";
import {
  Wallet,
  CheckCircle2,
  Star,
  MessageSquare,
  Lock,
  TrendingUp,
  DollarSign,
  Percent,
  Coins,
  Crown,
  Lightbulb,
  AlertTriangle,
  ChevronRight,
  Calendar,
  Repeat,
  Eye,
  Heart,
  Users,
  type LucideIcon,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { formatCordoba, shortDate, timeLabel, getInitials } from "@/utils/utils";
import Button from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import CenterModal from "@/components/ui/center-modal";
import AppHeader from "@/components/layout/app-header";
import {
  useAnalytics,
  type MonthBreakdown,
} from "@/components/professional/analytics/use-analytics";
import ChartCard from "./chart-card";

const INK = "#1e1b2e";
const CORAL = "#ff6a4c";
const GRAY = "#d4d4d8";

const Kpi: React.FC<{ icon: LucideIcon; label: string; value: string }> = ({
  icon: Icon,
  label,
  value,
}) => (
  <View className="flex-1 rounded-3xl border border-ink/10 bg-white p-5">
    <View className="h-10 w-10 items-center justify-center rounded-xl bg-ink">
      <Icon color={CORAL} size={20} />
    </View>
    <Text className="mt-4 font-display text-2xl text-ink">{value}</Text>
    <Text className="mt-1 font-sans text-sm text-ink/60">{label}</Text>
  </View>
);

/** Estadísticas del profesional (port de `components/analytics/analytics-view.tsx`). */
const AnalyticsView: React.FC = () => {
  const router = useRouter();
  const {
    user,
    hasActiveSubscription,
    authLoading,
    fin,
    conv,
    rep,
    ratePct,
    avgPerJob,
    completionRate,
    acceptanceRate,
    chatToOffer,
    offerToAccepted,
    trend,
    fiveStarPct,
    insights,
    monthlyBreakdown,
    ratingDistribution,
    repeatClientRate,
    repeatClientsCount,
    totalClientsCount,
    serviceBreakdown,
    lastWorkCompletedAt,
    lastNegotiationAt,
    viewSummary,
    profileViewers,
    favoritesCount,
    advFollowersCount,
    refreshing,
    onRefresh,
  } = useAnalytics();
  const [selectedMonth, setSelectedMonth] = React.useState<MonthBreakdown | null>(
    null,
  );

  const Header = <AppHeader basePath="/professional" />;

  if (authLoading || !user) {
    return (
      <SafeAreaView
        className="flex-1 bg-cloud"
        style={{ flex: 1 }}
        edges={["top"]}
      >
        {Header}
        <Loader label="Cargando estadísticas…" className="flex-1" />
      </SafeAreaView>
    );
  }

  // Ancho disponible para charts (pantalla - paddings de pantalla y card).
  const screenW = Dimensions.get("window").width;
  const cardInnerW = screenW - 20 * 2 - 24 * 2; // padding pantalla(20) + card(24)

  const jobsCompleted = fin.jobsCompletedCount;
  const jobsCancelled = fin.jobsCancelledCount;
  const reviewsOther = Math.max(0, rep.totalReviewsCount - rep.fiveStarCount);

  return (
    <SafeAreaView
      className="flex-1 bg-cloud"
      style={{ flex: 1 }}
      edges={["top"]}
    >
      {Header}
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
          <Text className="font-display text-3xl text-ink">Estadísticas</Text>
          <Text className="mt-1 font-sans text-base text-ink/70">
            Mida su desempeño y haga crecer su negocio.
          </Text>
        </View>

        {/* KPIs básicos (todos los planes) */}
        <View className="flex-row gap-3">
          <Kpi
            icon={CheckCircle2}
            label="Trabajos completados"
            value={String(fin.jobsCompletedCount)}
          />
          <Kpi
            icon={Star}
            label="Calificación promedio"
            value={rep.avgRating ? rep.avgRating.toFixed(1) : "—"}
          />
        </View>
        <View className="flex-row gap-3">
          <Kpi
            icon={MessageSquare}
            label="Reseñas"
            value={String(rep.totalReviewsCount)}
          />
          <Kpi
            icon={TrendingUp}
            label="Trabajos este mes"
            value={String(fin.monthlyCompletedJobsCount)}
          />
        </View>

        {/* Vistas — conteos para todos; "quién te vio" es Pro */}
        <ChartCard
          title="Vistas de tu perfil y servicios"
          subtitle="Cuánta gente está viendo tu trabajo"
        >
          <View className="rounded-2xl bg-mist p-4">
            <View className="flex-row items-center gap-2">
              <Eye color={CORAL} size={20} />
              <Text className="font-display text-3xl text-ink">
                {viewSummary.profileViewsCount}
              </Text>
            </View>
            <Text className="mt-1 font-sans text-sm text-ink/60">
              Vistas de perfil · {viewSummary.profileViewersCount}{" "}
              {viewSummary.profileViewersCount === 1 ? "persona" : "personas"}
            </Text>
          </View>

          {viewSummary.serviceViews.length > 0 ? (
            <View className="mt-4 gap-2">
              <Text className="font-sans-bold text-sm text-ink">
                Vistas por servicio
              </Text>
              {viewSummary.serviceViews.map((s) => (
                // Pro: la fila abre "quién vio" ese servicio; Free solo ve conteos.
                <Pressable
                  key={s.serviceUuid}
                  disabled={!hasActiveSubscription}
                  onPress={() =>
                    router.push(
                      `/professional/viewers?serviceUuid=${s.serviceUuid}&title=${encodeURIComponent(s.title)}`,
                    )
                  }
                  className="flex-row items-center justify-between gap-2 border-b border-ink/5 pb-2 active:opacity-70"
                >
                  <Text
                    className="flex-1 font-sans text-sm text-ink/75"
                    numberOfLines={1}
                  >
                    {s.title}
                  </Text>
                  <View className="flex-row items-center gap-1">
                    <Eye color="#1e1b2e66" size={14} />
                    <Text className="font-sans-bold text-sm text-ink">
                      {s.viewsCount}
                    </Text>
                    {hasActiveSubscription ? (
                      <ChevronRight color="#1e1b2e4d" size={16} />
                    ) : null}
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null}

          {/* Quién te vio */}
          <View className="mt-5 border-t border-ink/10 pt-4">
            <View className="flex-row items-center justify-between gap-2">
              <Text className="font-sans-bold text-sm text-ink">Quién te vio</Text>
              {hasActiveSubscription && profileViewers.length > 0 ? (
                <Pressable
                  onPress={() => router.push("/professional/viewers")}
                  className="active:opacity-70"
                >
                  <Text className="font-sans-bold text-sm text-coral">
                    Ver todos
                  </Text>
                </Pressable>
              ) : null}
            </View>
            {hasActiveSubscription ? (
              profileViewers.length > 0 ? (
                <View className="mt-3 gap-3">
                  {profileViewers.slice(0, 5).map((v) => (
                    <View key={v.uuid} className="flex-row items-center gap-3">
                      <View className="h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-ink">
                        {v.viewerPictureProfile ? (
                          <Image
                            source={v.viewerPictureProfile}
                            style={{ width: 40, height: 40 }}
                          />
                        ) : (
                          <Text className="font-display text-xs text-white">
                            {getInitials(v.viewerFirstname, v.viewerLastname)}
                          </Text>
                        )}
                      </View>
                      <View className="flex-1">
                        <Text
                          className="font-sans-medium text-sm text-ink"
                          numberOfLines={1}
                        >
                          {v.viewerFirstname} {v.viewerLastname}
                        </Text>
                        <Text className="font-sans text-xs text-ink/50">
                          {v.viewerCityName ? `${v.viewerCityName} · ` : ""}
                          {shortDate(v.updatedAt)}
                        </Text>
                      </View>
                      {v.viewCount > 1 ? (
                        <View className="rounded-full bg-mist px-2 py-0.5">
                          <Text className="font-sans text-[11px] text-ink/60">
                            {v.viewCount}×
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ))}
                </View>
              ) : (
                <Text className="mt-2 font-sans text-sm text-ink/55">
                  Todavía nadie ha visto tu perfil. Comparte lo que ofreces para
                  atraer clientes.
                </Text>
              )
            ) : (
              <View className="mt-3 flex-row items-center gap-3 rounded-2xl bg-ink p-4">
                <View className="h-10 w-10 items-center justify-center rounded-2xl bg-coral">
                  <Lock color={INK} size={20} />
                </View>
                <View className="flex-1">
                  <Text className="font-sans-bold text-sm text-white">
                    Hazte Pro para ver quién te vio
                  </Text>
                  <Text className="mt-0.5 font-sans text-xs text-white/65">
                    Nombre, foto y ciudad de cada cliente que visitó tu perfil.
                  </Text>
                </View>
              </View>
            )}
          </View>
        </ChartCard>

        {hasActiveSubscription ? (
          <>
            {/* KPI financiero (Pro) — lo más importante: dinero */}
            <View className="rounded-3xl bg-ink p-6">
              <View className="h-11 w-11 items-center justify-center rounded-2xl bg-coral">
                <Wallet color={INK} size={24} />
              </View>
              <Text className="mt-4 font-display text-4xl text-coral">
                {formatCordoba(fin.totalEarnedNio)}
              </Text>
              <Text className="mt-1 font-sans text-sm text-white/70">
                Ingresos acumulados (NIO)
              </Text>
            </View>

            {/* Desglose por mes (Pro) — detalle de ingresos */}
            {monthlyBreakdown.length > 0 ? (
              <ChartCard
                title="Desglose por mes"
                subtitle="Toque un mes para ver el detalle"
              >
                <View className="gap-2">
                  {monthlyBreakdown.map((m) => (
                    <Pressable
                      key={m.key}
                      onPress={() => setSelectedMonth(m)}
                      className="flex-row items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3 active:opacity-80"
                    >
                      <View className="h-10 w-10 items-center justify-center rounded-xl bg-mist">
                        <Calendar color="#ff6a4c" size={18} />
                      </View>
                      <View className="flex-1">
                        <Text className="font-sans-bold text-ink">{m.label}</Text>
                        <Text className="font-sans text-xs text-ink/55">
                          {m.count} trabajo{m.count === 1 ? "" : "s"} completado
                          {m.count === 1 ? "" : "s"}
                        </Text>
                      </View>
                      <Text className="font-display text-lg text-ink">
                        {formatCordoba(m.total)}
                      </Text>
                      <ChevronRight color="#1e1b2e66" size={18} />
                    </Pressable>
                  ))}
                </View>
              </ChartCard>
            ) : null}

            {/* Conversión de negociación */}
            <ChartCard
              title="Conversión de negociación"
              subtitle="Qué tan seguido sus chats terminan en contratación"
            >
              <View className="flex-row items-center gap-6">
                <PieChart
                  donut
                  radius={62}
                  innerRadius={48}
                  data={[
                    { value: Math.max(0, ratePct), color: CORAL },
                    { value: Math.max(0, 100 - ratePct), color: GRAY },
                  ]}
                  centerLabelComponent={() => (
                    <Text className="font-display text-2xl text-ink">
                      {Math.round(ratePct)}%
                    </Text>
                  )}
                />
                <Text className="flex-1 font-sans text-sm text-ink/65">
                  De {conv.chatsOpenedCount} chats abiertos,{" "}
                  {conv.offersAcceptedCount} terminaron en contratación.
                </Text>
              </View>
            </ChartCard>

            {/* KPIs derivados (Pro) */}
            <View className="flex-row gap-3">
              <Kpi
                icon={Coins}
                label="Ingreso por trabajo"
                value={formatCordoba(avgPerJob)}
              />
              <Kpi
                icon={DollarSign}
                label="Ingresos en USD"
                value={`$${fin.totalEarnedUsd.toLocaleString("en-US")}`}
              />
            </View>
            <View className="flex-row gap-3">
              <Kpi
                icon={CheckCircle2}
                label="Tasa de finalización"
                value={`${completionRate}%`}
              />
              <Kpi
                icon={Percent}
                label="Ofertas aceptadas"
                value={`${acceptanceRate}%`}
              />
            </View>
            {/* Señales de demanda: guardados en favoritos + seguidores */}
            <View className="flex-row gap-3">
              <Kpi
                icon={Heart}
                label="Guardaron sus servicios"
                value={String(favoritesCount)}
              />
              <Kpi
                icon={Users}
                label="Seguidores"
                value={String(advFollowersCount)}
              />
            </View>

            {/* Tendencia mensual (Pro) */}
            {trend.length > 0 ? (
              <ChartCard
                title="Tendencia de ingresos y trabajos"
                subtitle="Ingresos y trabajos completados mes a mes"
              >
                <LineChart
                  areaChart
                  data={trend}
                  width={cardInnerW - 40}
                  height={200}
                  spacing={
                    trend.length > 1
                      ? (cardInnerW - 80) / (trend.length - 1)
                      : 40
                  }
                  initialSpacing={20}
                  endSpacing={10}
                  thickness={2.5}
                  color={INK}
                  startFillColor={CORAL}
                  endFillColor={CORAL}
                  startOpacity={0.6}
                  endOpacity={0.1}
                  dataPointsColor={INK}
                  dataPointsRadius={3}
                  yAxisColor="transparent"
                  xAxisColor="rgba(25,26,35,0.1)"
                  rulesColor="rgba(25,26,35,0.06)"
                  yAxisTextStyle={{ color: "rgba(25,26,35,0.5)", fontSize: 11 }}
                  xAxisLabelTextStyle={{ color: INK, fontSize: 11 }}
                  formatYLabel={(v: string) => {
                    const n = Number(v);
                    return n >= 1000 ? `${n / 1000}k` : String(n);
                  }}
                  noOfSections={4}
                />
                <View className="mt-4 flex-row flex-wrap gap-2 border-t border-ink/10 pt-4">
                  {trend.map((t) => (
                    <View
                      key={t.label}
                      className="rounded-full bg-mist px-3 py-1"
                    >
                      <Text className="font-sans text-xs text-ink/70">
                        {t.label}:{" "}
                        <Text className="font-sans-bold text-ink">{t.jobs}</Text>{" "}
                        trab.
                      </Text>
                    </View>
                  ))}
                </View>
              </ChartCard>
            ) : null}

            {/* Consejos / insights (Pro) */}
            <View className="rounded-3xl border border-ink/10 bg-white p-5">
              <View className="flex-row items-center gap-2">
                <View className="h-9 w-9 items-center justify-center rounded-2xl bg-coral/10">
                  <Lightbulb color={CORAL} size={18} />
                </View>
                <View>
                  <Text className="font-display text-lg text-ink">
                    Consejos para crecer
                  </Text>
                  <Text className="font-sans text-xs text-ink/55">
                    Basados en su desempeño reciente
                  </Text>
                </View>
              </View>
              <View className="mt-4 gap-2.5">
                {insights.map((it, i) => {
                  const good = it.tone === "good";
                  const Icon = good ? CheckCircle2 : AlertTriangle;
                  return (
                    <View
                      key={i}
                      style={{
                        backgroundColor: good
                          ? "rgba(22,163,74,0.08)"
                          : "rgba(245,158,11,0.10)",
                      }}
                      className="flex-row items-start gap-3 rounded-2xl p-3"
                    >
                      <Icon color={good ? "#16a34a" : "#f59e0b"} size={18} />
                      <Text className="flex-1 font-sans text-sm leading-relaxed text-ink/80">
                        {it.text}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Trabajos: completados vs cancelados */}
            <ChartCard
              title="Trabajos"
              subtitle="Completados frente a cancelados"
            >
              <View className="flex-row items-center gap-6">
                <PieChart
                  donut
                  radius={80}
                  innerRadius={55}
                  data={[
                    { value: jobsCompleted || 0.0001, color: CORAL },
                    { value: jobsCancelled || 0.0001, color: INK },
                  ]}
                />
                <View className="gap-2">
                  <View className="flex-row items-center gap-2">
                    <View className="h-3 w-3 rounded-full bg-coral" />
                    <Text className="font-sans text-sm text-ink">
                      Completados:{" "}
                      <Text className="font-bold">{jobsCompleted}</Text>
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <View className="h-3 w-3 rounded-full bg-ink" />
                    <Text className="font-sans text-sm text-ink">
                      Cancelados:{" "}
                      <Text className="font-bold">{jobsCancelled}</Text>
                    </Text>
                  </View>
                </View>
              </View>
            </ChartCard>

            {/* Embudo de negociación */}
            <ChartCard
              title="Embudo de negociación"
              subtitle="De chats abiertos a ofertas aceptadas"
            >
              <View className="gap-4">
                {[
                  {
                    label: "Chats abiertos",
                    value: conv.chatsOpenedCount,
                    color: GRAY,
                  },
                  {
                    label: "Ofertas enviadas",
                    value: conv.offersSentCount,
                    color: INK,
                  },
                  {
                    label: "Ofertas aceptadas",
                    value: conv.offersAcceptedCount,
                    color: CORAL,
                  },
                  {
                    label: "Ofertas rechazadas",
                    value: conv.offersRejectedCount,
                    color: "#dc2626",
                  },
                ].map((row) => {
                  const max = Math.max(
                    conv.chatsOpenedCount,
                    conv.offersSentCount,
                    conv.offersAcceptedCount,
                    conv.offersRejectedCount,
                    1,
                  );
                  const pct = (row.value / max) * 100;
                  return (
                    <View key={row.label} className="gap-1.5">
                      <View className="flex-row items-center justify-between">
                        <Text className="font-sans-medium text-sm text-ink">
                          {row.label}
                        </Text>
                        <Text className="font-sans-bold text-sm text-ink">
                          {row.value}
                        </Text>
                      </View>
                      <View className="h-3 w-full overflow-hidden rounded-full bg-ink/5">
                        <View
                          style={{
                            width: `${Math.max(pct, 3)}%`,
                            backgroundColor: row.color,
                          }}
                          className="h-3 rounded-full"
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
              <View className="mt-4 flex-row gap-3 border-t border-ink/10 pt-4">
                <View className="flex-1">
                  <Text className="font-display text-xl text-ink">
                    {chatToOffer}%
                  </Text>
                  <Text className="font-sans text-sm text-ink/55">
                    de chats reciben oferta
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="font-display text-xl text-ink">
                    {offerToAccepted}%
                  </Text>
                  <Text className="font-sans text-sm text-ink/55">
                    de ofertas se aceptan
                  </Text>
                </View>
              </View>
            </ChartCard>

            {/* Reputación */}
            <ChartCard
              title="Reputación"
              subtitle="Distribución de sus reseñas"
            >
              <View className="flex-row items-center gap-6">
                <PieChart
                  donut
                  radius={80}
                  innerRadius={55}
                  data={[
                    { value: rep.fiveStarCount || 0.0001, color: CORAL },
                    { value: reviewsOther || 0.0001, color: GRAY },
                  ]}
                />
                <View className="flex-1">
                  <View className="flex-row items-center gap-1">
                    <Text className="font-display text-3xl text-ink">
                      {rep.avgRating ? rep.avgRating.toFixed(1) : "—"}
                    </Text>
                    <Star color={CORAL} fill={CORAL} size={24} />
                  </View>
                  <Text className="mt-2 font-sans text-sm text-ink/65">
                    {rep.fiveStarCount} de {rep.totalReviewsCount} son de 5★
                    {rep.totalReviewsCount > 0 ? ` (${fiveStarPct}%)` : ""}.
                  </Text>
                </View>
              </View>
            </ChartCard>

            {/* Servicio estrella */}
            <View className="rounded-3xl bg-ink p-6">
              <View className="h-11 w-11 items-center justify-center rounded-2xl bg-coral">
                <Crown color={INK} size={24} />
              </View>
              <Text className="mt-4 font-sans text-sm font-medium uppercase tracking-wide text-coral">
                Servicio estrella
              </Text>
              <Text className="mt-3 font-display text-2xl leading-tight text-white">
                {rep.mostProfitableServiceName ?? "Aún sin datos"}
              </Text>
              <Text className="mt-2 font-sans text-sm text-white/65">
                {rep.mostProfitableServiceName
                  ? "Es el servicio que más ingresos le ha generado. Considere destacarlo y mantener su disponibilidad."
                  : "Cuando complete más trabajos, aquí verá cuál es su servicio más rentable."}
              </Text>
            </View>

            {/* Distribución de calificaciones (1★–5★) */}
            <ChartCard
              title="Distribución de calificaciones"
              subtitle="Cuántas reseñas tiene por puntaje"
            >
              <View className="gap-2.5">
                {[...ratingDistribution].reverse().map((b) => {
                  const maxCount = Math.max(
                    ...ratingDistribution.map((r) => r.count),
                    1,
                  );
                  const pct = (b.count / maxCount) * 100;
                  return (
                    <View key={b.stars} className="flex-row items-center gap-3">
                      <View className="w-10 flex-row items-center gap-0.5">
                        <Text className="font-sans-bold text-sm text-ink">
                          {b.stars}
                        </Text>
                        <Star color={CORAL} fill={CORAL} size={12} />
                      </View>
                      <View className="h-3 flex-1 overflow-hidden rounded-full bg-ink/5">
                        <View
                          style={{
                            width: `${Math.max(pct, b.count > 0 ? 4 : 0)}%`,
                            backgroundColor: CORAL,
                          }}
                          className="h-3 rounded-full"
                        />
                      </View>
                      <Text className="w-8 text-right font-sans-medium text-sm text-ink/70">
                        {b.count}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </ChartCard>

            {/* Clientes que repiten */}
            <ChartCard
              title="Clientes que repiten"
              subtitle="Clientes que le contrataron más de una vez"
            >
              <View className="flex-row items-center gap-6">
                <View className="h-16 w-16 items-center justify-center rounded-2xl bg-coral/15">
                  <Repeat color={CORAL} size={28} />
                </View>
                <View className="flex-1">
                  <Text className="font-display text-3xl text-ink">
                    {repeatClientRate}%
                  </Text>
                  <Text className="mt-1 font-sans text-sm text-ink/65">
                    {repeatClientsCount} de {totalClientsCount} clientes volvieron
                    a contratarlo.
                  </Text>
                </View>
              </View>
            </ChartCard>

            {/* Rendimiento por servicio */}
            <ChartCard
              title="Rendimiento por servicio"
              subtitle="Ingresos y trabajos completados por servicio"
            >
              {serviceBreakdown.length > 0 ? (
                <View className="gap-4">
                  {serviceBreakdown.map((s) => {
                    const maxRev = Math.max(
                      ...serviceBreakdown.map((x) => x.revenueNio),
                      1,
                    );
                    const pct = (s.revenueNio / maxRev) * 100;
                    return (
                      <View key={s.serviceUuid ?? s.title} className="gap-1.5">
                        <View className="flex-row items-center justify-between gap-2">
                          <Text
                            className="flex-1 font-sans-medium text-sm text-ink"
                            numberOfLines={1}
                          >
                            {s.title}
                          </Text>
                          <Text className="font-sans-bold text-sm text-ink">
                            {formatCordoba(s.revenueNio)}
                          </Text>
                        </View>
                        <View className="h-3 w-full overflow-hidden rounded-full bg-ink/5">
                          <View
                            style={{
                              width: `${Math.max(pct, 3)}%`,
                              backgroundColor: CORAL,
                            }}
                            className="h-3 rounded-full"
                          />
                        </View>
                        <Text className="font-sans text-xs text-ink/50">
                          {s.bookingsCount}{" "}
                          {s.bookingsCount === 1 ? "trabajo" : "trabajos"}{" "}
                          completados
                        </Text>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Text className="font-sans text-sm text-ink/55">
                  Cuando complete trabajos verá aquí qué servicios le rinden más.
                </Text>
              )}
            </ChartCard>

            {/* Actividad reciente */}
            {lastWorkCompletedAt || lastNegotiationAt ? (
              <View className="gap-3 rounded-3xl border border-ink/10 bg-white p-5">
                <Text className="font-sans font-bold text-ink">
                  Actividad reciente
                </Text>
                {lastWorkCompletedAt ? (
                  <View className="flex-row items-center gap-2">
                    <CheckCircle2 color={CORAL} size={16} />
                    <Text className="font-sans text-sm text-ink/70">
                      Último trabajo completado: {shortDate(lastWorkCompletedAt)}
                    </Text>
                  </View>
                ) : null}
                {lastNegotiationAt ? (
                  <View className="flex-row items-center gap-2">
                    <MessageSquare color={CORAL} size={16} />
                    <Text className="font-sans text-sm text-ink/70">
                      Última negociación: {shortDate(lastNegotiationAt)}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </>
        ) : (
          /* Upsell para usuarios sin Pro */
          <View className="gap-5 rounded-3xl bg-ink p-6">
            <View className="flex-row items-start gap-4">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-coral">
                <Lock color={INK} size={24} />
              </View>
              <View className="flex-1">
                <View className="self-start rounded-lg bg-coral px-2.5 py-0.5">
                  <Text className="font-sans text-xs font-medium text-ink">
                    Plan Pro
                  </Text>
                </View>
                <Text className="mt-2 font-display text-xl text-white">
                  Desbloquee las estadísticas avanzadas
                </Text>
                <Text className="mt-1 font-sans text-sm text-white/70">
                  Con Pro accede a su tendencia de ingresos mes a mes, el embudo
                  de negociación, su servicio más rentable, ingreso promedio por
                  trabajo y gráficas de su reputación.
                </Text>
              </View>
            </View>
            <Button
              variant="accent"
              size="lg"
              fullWidth
              onPress={() => router.push("/professional/subscription")}
            >
              Mejorar a Pro
            </Button>
          </View>
        )}
      </ScrollView>

      {/* Detalle del mes */}
      <CenterModal
        open={!!selectedMonth}
        onClose={() => setSelectedMonth(null)}
        title={selectedMonth?.label ?? ""}
      >
        {/* Resumen del mes */}
        <View className="mb-4 rounded-2xl bg-ink p-4">
          <Text className="font-sans text-xs uppercase tracking-wide text-white/50">
            Total ganado
          </Text>
          <Text className="mt-1 font-display text-3xl text-coral">
            {formatCordoba(selectedMonth?.total ?? 0)}
          </Text>
          <View className="mt-3 flex-row gap-4 border-t border-white/10 pt-3">
            <View className="flex-1">
              <Text className="font-display text-lg text-white">
                {selectedMonth?.count ?? 0}
              </Text>
              <Text className="font-sans text-xs text-white/60">Trabajos</Text>
            </View>
            <View className="flex-1">
              <Text className="font-display text-lg text-white">
                {formatCordoba(
                  selectedMonth
                    ? Math.round(
                        selectedMonth.total / Math.max(selectedMonth.count, 1),
                      )
                    : 0,
                )}
              </Text>
              <Text className="font-sans text-xs text-white/60">
                Promedio / trabajo
              </Text>
            </View>
          </View>
        </View>

        <Text className="mb-2 font-sans-bold text-sm text-ink">
          Trabajos completados
        </Text>
        <View className="gap-2">
          {selectedMonth?.bookings.map((b) => (
            <View
              key={b.uuid}
              className="rounded-2xl border border-ink/10 p-3"
            >
              <View className="flex-row items-center justify-between gap-3">
                <Text
                  className="flex-1 font-sans-bold text-sm text-ink"
                  numberOfLines={1}
                >
                  {b.service?.title ?? b.title}
                </Text>
                <Text className="font-display text-base text-ink">
                  {b.totalPrice != null ? formatCordoba(b.totalPrice) : "—"}
                </Text>
              </View>
              <Text className="mt-1 font-sans text-xs text-ink/55">
                {shortDate(b.scheduledAt)} · {timeLabel(b.scheduledAt)} ·{" "}
                {b.client.firstname} {b.client.lastname}
              </Text>
            </View>
          ))}
        </View>
      </CenterModal>
    </SafeAreaView>
  );
};

export default AnalyticsView;
