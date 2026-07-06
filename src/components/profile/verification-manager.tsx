import React from "react";
import { Alert } from "react-native";
import { gql, useMutation } from "@apollo/client";
import {
  BadgeCheck,
  Clock,
  Check,
  X,
  Star,
  TrendingUp,
  Search,
  type LucideIcon,
} from "lucide-react-native";
import { View, Text } from "@/tw";
import { useAuth } from "@/context/auth";
import { useProfessional } from "@/context/professional";
import { VerificationStatus } from "@/graphql/enums";
import Button from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import VerifiedCheck from "@/components/ui/check";

const REQUEST_VERIFICATION = gql`
  mutation RequestVerification {
    requestVerification {
      status
    }
  }
`;

const BENEFITS: { icon: LucideIcon; title: string; desc: string }[] = [
  {
    icon: BadgeCheck,
    title: "Insignia de verificado",
    desc: "Una insignia visible que genera confianza inmediata.",
  },
  {
    icon: Search,
    title: "Aparecés primero",
    desc: "Los perfiles verificados tienen prioridad en las búsquedas.",
  },
  {
    icon: TrendingUp,
    title: "Más contrataciones",
    desc: "Los clientes prefieren contratar a profesionales verificados.",
  },
  {
    icon: Star,
    title: "Mayor reputación",
    desc: "Refuerza tus reseñas con el respaldo de MarketWorks.",
  },
];

/** Gestor de verificación (port del web). */
const VerificationManager: React.FC = () => {
  const { user, updateSession } = useAuth();
  const { hasActiveSubscription, userDocs } = useProfessional();
  const [open, setOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [requestVerification] = useMutation(REQUEST_VERIFICATION);

  const status = user?.verificationStatus;
  const isVerified = !!user?.isVerified || status === VerificationStatus.Verified;
  const isPending = !isVerified && status === VerificationStatus.Pending;
  const hasDocs = userDocs.length > 0;
  const canRequest = hasActiveSubscription && hasDocs;

  const handleRequest = async () => {
    setSubmitting(true);
    try {
      await requestVerification();
      await updateSession();
      setOpen(false);
      Alert.alert("Listo", "Solicitud de verificación enviada.");
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo enviar la solicitud.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="gap-5">
      {/* Estado actual */}
      {isVerified ? (
        <View className="flex-row items-center gap-4 rounded-3xl bg-ink p-6">
          <VerifiedCheck verified size="md" />
          <View className="flex-1">
            <Text className="font-display text-xl text-white">
              Tu perfil está verificado
            </Text>
            <Text className="mt-1 font-sans text-sm text-white/70">
              Disfrutás de todos los beneficios de un perfil verificado.
            </Text>
          </View>
        </View>
      ) : isPending ? (
        <View className="flex-row items-center gap-4 rounded-3xl bg-mist p-6">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-ink">
            <Clock color="#ff6a4c" size={24} />
          </View>
          <View className="flex-1">
            <Text className="font-display text-xl text-ink">
              Solicitud en revisión
            </Text>
            <Text className="mt-1 font-sans text-sm text-ink/70">
              Estamos revisando tus documentos. Te avisamos pronto.
            </Text>
          </View>
        </View>
      ) : (
        <View className="rounded-3xl border border-ink/10 bg-white p-6">
          <View className="flex-row items-start gap-4">
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-ink">
              <BadgeCheck color="#ff6a4c" size={24} />
            </View>
            <View className="flex-1">
              <Text className="font-display text-xl text-ink">
                Tu perfil aún no está verificado
              </Text>
              <Text className="mt-1 font-sans text-sm text-ink/70">
                Verificate para generar más confianza y conseguir más clientes.
              </Text>
            </View>
          </View>
          <Button className="mt-4" fullWidth onPress={() => setOpen(true)}>
            Solicitar verificación
          </Button>
        </View>
      )}

      {/* Beneficios */}
      <View>
        <Text className="font-sans text-sm font-medium uppercase tracking-wide text-ink/50">
          Beneficios de un perfil verificado
        </Text>
        <View className="mt-3 gap-3">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <View
                key={b.title}
                className="flex-row items-start gap-3 rounded-2xl border border-ink/10 bg-white p-4"
              >
                <View className="h-11 w-11 items-center justify-center rounded-2xl bg-ink">
                  <Icon color="#ff6a4c" size={22} />
                </View>
                <View className="flex-1">
                  <Text className="font-sans font-bold text-ink">{b.title}</Text>
                  <Text className="mt-1 font-sans text-sm text-ink/65">{b.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Modal de solicitud */}
      <Modal open={open} onClose={() => setOpen(false)} title="Solicitar verificación">
        <Text className="font-sans text-sm text-ink/70">
          Para verificar tu cuenta necesitás cumplir con lo siguiente:
        </Text>
        <View className="mt-4 gap-3">
          {[
            { ok: hasActiveSubscription, label: "Tener el plan Pro activo" },
            { ok: hasDocs, label: "Haber subido al menos un documento" },
          ].map((req) => (
            <View key={req.label} className="flex-row items-center gap-3">
              <View
                className={`h-6 w-6 items-center justify-center rounded-full ${
                  req.ok ? "bg-coral" : "bg-ink/10"
                }`}
              >
                {req.ok ? (
                  <Check color="#ffffff" size={14} strokeWidth={3} />
                ) : (
                  <X color="#1e1b2e80" size={14} />
                )}
              </View>
              <Text className={`font-sans text-sm ${req.ok ? "text-ink" : "text-ink/60"}`}>
                {req.label}
              </Text>
            </View>
          ))}
        </View>

        {!canRequest ? (
          <Text className="mt-4 rounded-2xl bg-mist p-4 font-sans text-sm text-ink/70">
            {!hasActiveSubscription
              ? "Activá el plan Pro y subí tus documentos para solicitar la verificación."
              : "Subí al menos un documento en Documentos para continuar."}
          </Text>
        ) : null}

        <Button
          className="mt-5"
          fullWidth
          disabled={!canRequest}
          loading={submitting}
          loadingText="Enviando…"
          onPress={handleRequest}
        >
          Confirmar solicitud
        </Button>
      </Modal>
    </View>
  );
};

export default VerificationManager;
