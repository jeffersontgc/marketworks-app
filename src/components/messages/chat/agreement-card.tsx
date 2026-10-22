import React from "react";
import { CalendarCheck, Handshake, KeyRound } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { formatCordoba, fullDateTime } from "@/utils/utils";

interface Props {
  amount: number;
  scheduledAt?: string | null;
  /** PIN de inicio: solo llega al cliente (el backend lo oculta al profesional). */
  startPin?: string | null;
  isClient: boolean;
  onOpenBooking?: () => void;
}

/** Lo que ve cada parte al cerrar el trato: monto, fecha, siguiente paso y la reserva. */
const AgreementCard: React.FC<Props> = ({
  amount,
  scheduledAt,
  startPin,
  isClient,
  onOpenBooking,
}) => (
  <View
    className="overflow-hidden rounded-3xl border border-coral/30 bg-white"
    accessibilityLabel={`Acuerdo cerrado por ${formatCordoba(amount)}`}
  >
    <View className="flex-row items-center gap-2 bg-ink px-4 py-3">
      <Handshake color="#ff6a4c" size={18} />
      <Text className="font-sans-bold text-sm uppercase tracking-wide text-coral">
        Acuerdo cerrado
      </Text>
    </View>
    <View className="gap-3 p-4">
      <View>
        <Text className="font-sans text-xs text-ink/55">Precio acordado</Text>
        <Text className="font-display text-3xl text-ink">{formatCordoba(amount)}</Text>
      </View>

      {scheduledAt ? (
        <View className="flex-row items-center gap-2">
          <CalendarCheck color="#1e1b2e80" size={16} />
          <Text className="flex-1 font-sans text-sm capitalize text-ink/75">
            {fullDateTime(scheduledAt)}
          </Text>
        </View>
      ) : null}

      {isClient && startPin ? (
        <View className="flex-row items-center gap-3 rounded-2xl bg-coral/10 px-3 py-2.5">
          <KeyRound color="#ff6a4c" size={18} />
          <View className="flex-1">
            <Text className="font-sans text-xs text-ink/60">PIN para iniciar el trabajo</Text>
            <Text
              className="font-display text-xl tracking-[0.3em] text-ink"
              accessibilityLabel={`PIN ${startPin.split("").join(" ")}`}
            >
              {startPin}
            </Text>
          </View>
        </View>
      ) : null}

      <Text className="font-sans text-xs text-ink/60">
        {isClient
          ? "Déle el PIN al profesional cuando llegue. Puede seguir coordinando por este chat."
          : "Pídale el PIN al cliente al llegar para iniciar el trabajo."}
      </Text>

      {onOpenBooking ? (
        <Pressable
          onPress={onOpenBooking}
          accessibilityRole="button"
          accessibilityLabel="Ver reserva"
          className="min-h-[44px] items-center justify-center rounded-xl bg-ink active:opacity-80"
        >
          <Text className="font-sans-bold text-sm text-white">Ver reserva</Text>
        </Pressable>
      ) : null}
    </View>
  </View>
);

export default AgreementCard;
