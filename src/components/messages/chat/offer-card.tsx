import React from "react";
import { ActivityIndicator } from "react-native";
import { HandCoins } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { OfferStatus } from "@/graphql/enums";
import { formatCordoba, timeLabel } from "@/utils/utils";
import { OFFER_STATUS_LABELS } from "./chat.helpers";
import type { ChatThreadMessage } from "./chat.types";

const CORAL = "#ff6a4c";

interface Props {
  message: ChatThreadMessage;
  isMine: boolean;
  /** Nombre de quien propone, si no soy yo. */
  proposerName?: string;
  /** Se puede responder (chat abierto y la oferta sigue vigente). */
  canRespond: boolean;
  isResponding: boolean;
  onAccept: (messageUuid: string) => void;
  onReject: (messageUuid: string) => void;
  onCounter: (amount: number) => void;
}

/** Propuesta de precio: quién la hace, monto, estado y acciones de respuesta. */
const OfferCard: React.FC<Props> = ({
  message,
  isMine,
  proposerName,
  canRespond,
  isResponding,
  onAccept,
  onReject,
  onCounter,
}) => {
  const status = message.offerStatus ?? OfferStatus.Pending;
  const isPending = status === OfferStatus.Pending;
  const amount = message.offerAmount ?? 0;
  const isSuperseded = status === OfferStatus.Countered || status === OfferStatus.Rejected;
  const showActions = isPending && !isMine && canRespond && !message.localStatus;

  return (
    <View className={`w-[82%] ${isMine ? "self-end" : "self-start"}`}>
      <View
        className={`rounded-2xl border bg-white p-4 ${
          isPending ? "border-coral/40" : "border-ink/10"
        } ${isSuperseded ? "opacity-60" : ""}`}
        accessible={!showActions}
        accessibilityLabel={`Oferta de ${formatCordoba(amount)}, ${OFFER_STATUS_LABELS[status]}`}
      >
        <View className="flex-row items-center gap-2">
          <View className="h-8 w-8 items-center justify-center rounded-full bg-coral/10">
            <HandCoins color={CORAL} size={16} />
          </View>
          <Text className="flex-1 font-sans-bold text-xs uppercase tracking-wide text-coral">
            {isMine ? "Su propuesta" : `Propuesta de ${proposerName ?? "la otra parte"}`}
          </Text>
        </View>

        <Text
          className={`mt-2 font-display text-3xl text-ink ${isSuperseded ? "line-through" : ""}`}
        >
          {formatCordoba(amount)}
        </Text>

        <View className="mt-1 flex-row items-center justify-between">
          <Text className="font-sans text-xs text-ink/55">
            {message.localStatus === "sending"
              ? "Enviando…"
              : isPending
                ? isMine
                  ? "Esperando respuesta"
                  : "Pendiente de su respuesta"
                : OFFER_STATUS_LABELS[status]}
          </Text>
          <Text className="font-sans text-[11px] text-ink/40">{timeLabel(message.createdAt)}</Text>
        </View>

        {showActions ? (
          <View className="mt-3 gap-2">
            <Pressable
              disabled={isResponding}
              onPress={() => onAccept(message.uuid)}
              accessibilityRole="button"
              accessibilityLabel={`Aceptar ${formatCordoba(amount)}`}
              className="min-h-[44px] flex-row items-center justify-center gap-2 rounded-xl bg-coral active:opacity-80"
            >
              {isResponding ? <ActivityIndicator size="small" color="#ffffff" /> : null}
              <Text className="font-sans-bold text-sm text-white">Aceptar y cerrar acuerdo</Text>
            </Pressable>
            <View className="flex-row gap-2">
              <Pressable
                disabled={isResponding}
                onPress={() => onCounter(amount)}
                accessibilityRole="button"
                accessibilityLabel="Hacer una contraoferta"
                className="min-h-[44px] flex-1 items-center justify-center rounded-xl border border-ink/15 active:opacity-80"
              >
                <Text className="font-sans-medium text-sm text-ink">Contraofertar</Text>
              </Pressable>
              <Pressable
                disabled={isResponding}
                onPress={() => onReject(message.uuid)}
                accessibilityRole="button"
                accessibilityLabel="Rechazar oferta"
                className="min-h-[44px] flex-1 items-center justify-center rounded-xl border border-ink/15 active:opacity-80"
              >
                <Text className="font-sans-medium text-sm text-ink/70">Rechazar</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
};

export default React.memo(OfferCard);
