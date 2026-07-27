import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Check,
  Minus,
  ShieldCheck,
  Settings,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable } from "@/tw";
import {
  PRO_HIGHLIGHTS,
  PLAN_COMPARISON,
  SUBSCRIPTION_STATUS_LABEL,
  type PlanCellValue,
} from "@/utils/data";
import { longDate } from "@/utils/utils";
import Button from "@/components/ui/button";
import { useSubscription } from "@/components/professional/use-subscription";

const Cell: React.FC<{ value: PlanCellValue; pro?: boolean }> = ({ value, pro }) => {
  if (typeof value === "boolean") {
    return value ? (
      <View
        className={`h-6 w-6 items-center justify-center rounded-full ${
          pro ? "bg-coral" : "bg-ink/10"
        }`}
      >
        <Check color={pro ? "#ffffff" : "#1e1b2e"} size={14} strokeWidth={3} />
      </View>
    ) : (
      <Minus color="#1e1b2e4d" size={16} />
    );
  }
  return (
    <Text
      className={`font-sans text-sm ${pro ? "font-semibold text-ink" : "text-ink/70"}`}
    >
      {value}
    </Text>
  );
};

const BackButton: React.FC<{ onPress: () => void }> = ({ onPress }) => (
  <Pressable
    onPress={onPress}
    className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
  >
    <ArrowLeft color="#1e1b2e" size={18} />
    <Text className="font-sans text-sm font-bold text-ink">Volver</Text>
  </Pressable>
);

/** Pantalla de suscripción: plan activo (gestión) o paywall de upgrade. */
const SubscriptionManager: React.FC = () => {
  const router = useRouter();
  const {
    subscription,
    hasActiveSubscription,
    priceId,
    checkoutLoading,
    portalLoading,
    handleSubscribe,
    handleManage,
  } = useSubscription();

  // ── Suscripción activa ─────────────────────────────────────────
  if (hasActiveSubscription && subscription) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <ScrollView className="flex-1" contentContainerClassName="p-5 gap-5">
          <BackButton onPress={() => router.back()} />
          <View>
            <Text className="font-display text-3xl text-ink">Su plan</Text>
            <Text className="mt-1 font-sans text-base text-ink/70">
              Gestione su suscripción Pro.
            </Text>
          </View>

          <View className="gap-6 rounded-3xl bg-ink p-8">
            <View className="flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-2xl bg-coral">
                <ShieldCheck color="#1e1b2e" size={24} />
              </View>
              <View>
                <Text className="font-sans text-sm text-white/60">Plan actual</Text>
                <View className="flex-row items-center gap-2">
                  <Text className="font-display text-2xl text-white">Pro</Text>
                  <View className="rounded-full bg-coral px-2.5 py-0.5">
                    <Text className="font-sans text-xs font-medium text-ink">
                      {SUBSCRIPTION_STATUS_LABEL[subscription.status] ??
                        subscription.status}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <Text className="font-sans text-white/75">
              {subscription.cancelAtPeriodEnd
                ? `Su plan se cancelará el ${longDate(subscription.currentPeriodEnd)}.`
                : subscription.currentPeriodEnd
                  ? `Se renueva el ${longDate(subscription.currentPeriodEnd)}.`
                  : "Su plan Pro está activo."}
            </Text>

            <Button
              variant="accent"
              size="lg"
              onPress={handleManage}
              loading={portalLoading}
              loadingText="Abriendo…"
            >
              <Settings color="#ffffff" size={20} />
              <Text className="font-sans text-base font-bold text-white">
                Gestionar suscripción
              </Text>
            </Button>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Sin suscripción: paywall ───────────────────────────────────
  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-6">
        <BackButton onPress={() => router.back()} />

        <View>
          <View className="self-start rounded-lg bg-coral px-3 py-1">
            <Text className="font-sans text-sm font-medium text-ink">Plan Pro</Text>
          </View>
          <Text className="mt-4 font-display text-3xl leading-tight text-ink">
            Consiga más clientes y haga crecer su negocio
          </Text>
          <Text className="mt-3 font-sans text-base text-ink/70">
            Con Pro aparece primero ante los clientes de su zona, cubre todo el
            país y sabe exactamente quién lo busca: quién lo vio, quién lo sigue
            y quién guardó sus servicios.
          </Text>
        </View>

        {/* Beneficios */}
        <View className="gap-4">
          {PRO_HIGHLIGHTS.map((h) => {
            const Icon = h.icon;
            return (
              <View key={h.title} className="flex-row gap-4 rounded-3xl bg-mist p-5">
                <View className="h-11 w-11 items-center justify-center rounded-2xl bg-ink">
                  <Icon color="#ff6a4c" size={24} />
                </View>
                <View className="flex-1">
                  <Text className="font-sans font-bold text-ink">{h.title}</Text>
                  <Text className="mt-0.5 font-sans text-sm text-ink/65">{h.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Comparación Gratis vs Pro */}
        <View className="overflow-hidden rounded-3xl border border-ink/10 bg-white">
          <View className="flex-row border-b border-ink/10">
            <View className="flex-1 p-4">
              <Text className="font-sans text-sm font-medium text-ink/60">
                Compare los planes
              </Text>
            </View>
            <View className="w-20 items-center p-4">
              <Text className="font-sans text-sm font-bold text-ink">Gratis</Text>
              <Text className="mt-1 font-sans text-xs text-ink/50">Actual</Text>
            </View>
            <View className="w-24 items-center bg-ink p-4">
              <Text className="font-sans text-sm font-bold text-coral">Pro</Text>
              <Text className="mt-1 font-sans text-xs text-white/60">C$360/mes</Text>
            </View>
          </View>
          {PLAN_COMPARISON.map((row, i) => (
            <View
              key={row.feature}
              className={`flex-row items-center ${i !== 0 ? "border-t border-ink/5" : ""}`}
            >
              <View className="flex-1 p-4">
                <Text className="font-sans text-sm text-ink/80">{row.feature}</Text>
              </View>
              <View className="w-20 items-center p-4">
                <Cell value={row.free} />
              </View>
              <View className="w-24 items-center bg-ink/[0.03] p-4">
                <Cell value={row.pro} pro />
              </View>
            </View>
          ))}
        </View>

        {/* CTA con precio */}
        <View className="gap-6 rounded-3xl bg-ink p-8">
          <View>
            <View className="flex-row items-baseline gap-1">
              <Text className="font-display text-4xl text-coral">C$360</Text>
              <Text className="font-sans text-base text-white/60">/mes</Text>
            </View>
            <Text className="mt-2 font-sans text-sm text-white/70">
              C$12 al día. Se paga solo con un trabajo extra al mes.
            </Text>
          </View>
          <View>
            <Button
              variant="accent"
              size="lg"
              fullWidth
              onPress={handleSubscribe}
              loading={checkoutLoading}
              loadingText="Redirigiendo…"
              disabled={!priceId}
            >
              Activar Pro
            </Button>
            <Text className="mt-3 text-center font-sans text-xs text-white/55">
              Cancele cuando quiera · Pago seguro con Stripe
            </Text>
            {!priceId ? (
              <Text className="mt-1 text-center font-sans text-xs text-white/45">
                Configure EXPO_PUBLIC_STRIPE_PRICE_ID para activar el pago.
              </Text>
            ) : null}
          </View>
        </View>

        <Pressable
          onPress={() => router.replace("/professional/dashboard")}
          className="items-center py-1 active:opacity-70"
        >
          <Text className="font-sans text-sm font-medium text-ink/60 underline">
            Seguir en el plan Gratis por ahora
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SubscriptionManager;
