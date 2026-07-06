import React from "react";
import { Dimensions } from "react-native";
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
  type LucideIcon,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable } from "@/tw";
import { formatCordoba } from "@/utils/utils";
import Button from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import AppHeader from "@/components/layout/app-header";
import { useAnalytics } from "@/components/analytics/use-analytics";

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

const ChartCard: React.FC<{
  title: string;
  subtitle: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => (
  <View className="rounded-3xl border border-ink/10 bg-white p-6">
    <Text className="font-sans text-lg font-bold text-ink">{title}</Text>
    <Text className="mt-0.5 font-sans text-sm text-ink/55">{subtitle}</Text>
    <View className="mt-6">{children}</View>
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
  } = useAnalytics();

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
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-4">
        <View>
          <Text className="font-display text-3xl text-ink">Estadísticas</Text>
          <Text className="mt-1 font-sans text-base text-ink/70">
            Mide tu desempeño y haz crecer tu negocio.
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
            value={`${fin.monthlyCompletedJobsCount} / 3`}
          />
        </View>

        {hasActiveSubscription ? (
          <>
            {/* KPI financiero (Pro) */}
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

            {/* Conversión de negociación */}
            <ChartCard
              title="Conversión de negociación"
              subtitle="Qué tan seguido tus chats terminan en contratación"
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

            {/* Tendencia mensual (Pro) */}
            {trend.length > 0 ? (
              <ChartCard
                title="Tendencia de ingresos"
                subtitle="Lo que has ganado mes a mes en los últimos meses"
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
              </ChartCard>
            ) : null}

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
                ].map((row) => {
                  const max = Math.max(
                    conv.chatsOpenedCount,
                    conv.offersSentCount,
                    conv.offersAcceptedCount,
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
            <ChartCard title="Reputación" subtitle="Distribución de tus reseñas">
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
                    {rep.fiveStarCount} de {rep.totalReviewsCount} son de 5★.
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
                  ? "Es el servicio que más ingresos te ha generado. Considera destacarlo y mantener tu disponibilidad."
                  : "Cuando completes más trabajos, aquí verás cuál es tu servicio más rentable."}
              </Text>
            </View>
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
                  Desbloquea las estadísticas avanzadas
                </Text>
                <Text className="mt-1 font-sans text-sm text-white/70">
                  Con Pro accedes a tu tendencia de ingresos mes a mes, el embudo
                  de negociación, tu servicio más rentable, ingreso promedio por
                  trabajo y gráficas de tu reputación.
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
    </SafeAreaView>
  );
};

export default AnalyticsView;
