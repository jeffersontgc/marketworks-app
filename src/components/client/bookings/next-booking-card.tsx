import React from "react";
import { MessageCircle } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { PIN_BOOKING_STATUSES } from "@/utils/data";
import { timeLabel } from "@/utils/utils";
import {
  BOOKING_STEP_LABELS,
  getBookingStep,
  getRelativeDayLabel,
  getTimeUntilLabel,
} from "./bookings.helpers";
import type { ClientBookingRow } from "./types";

interface NextBookingCardProps {
  booking: ClientBookingRow;
  onOpenDetail: (uuid: string) => void;
  onOpenChat: (conversationUuid: string) => void;
}

/**
 * "Su próxima reserva" (propuesta B): cuándo y cuánto falta, en qué paso va,
 * el PIN en grande y accesos al chat y al detalle.
 */
const NextBookingCard: React.FC<NextBookingCardProps> = ({ booking, onOpenDetail, onOpenChat }) => {
  const title = booking.service?.title ?? booking.title;
  const professionalName = `${booking.professional.firstname} ${booking.professional.lastname}`;
  const timeUntil = getTimeUntilLabel(booking.scheduledAt);
  const currentStep = getBookingStep(booking.status);
  const pin = PIN_BOOKING_STATUSES.has(booking.status) ? booking.startPin : null;
  const conversationUuid = booking.conversation?.uuid;

  return (
    <View className="overflow-hidden rounded-3xl bg-ink p-[18px]">
      {/* Brillo coral en la esquina (dos círculos que se desvanecen). */}
      <View className="absolute -right-20 -top-[90px] h-[220px] w-[220px] rounded-full bg-coral/20" />
      <View className="absolute -right-10 -top-[50px] h-[140px] w-[140px] rounded-full bg-coral/25" />

      <Text className="font-sans-bold text-[11px] uppercase tracking-[1.3px] text-coral">
        Su próxima reserva
      </Text>
      <Text className="mt-1.5 font-display text-[26px] text-white">
        {`${getRelativeDayLabel(booking.scheduledAt)} · ${timeLabel(booking.scheduledAt)}`}
        {timeUntil ? (
          <Text className="font-sans-medium text-[15px] text-white/70">{` (${timeUntil})`}</Text>
        ) : null}
      </Text>
      <Text className="mt-0.5 font-sans text-sm text-white/80" numberOfLines={1}>
        {`${title} · ${professionalName}`}
      </Text>

      <View
        className="mt-3.5 flex-row gap-1"
        accessible
        accessibilityLabel={`Paso ${currentStep} de ${BOOKING_STEP_LABELS.length}: ${BOOKING_STEP_LABELS[currentStep - 1] ?? ""}`}
      >
        {BOOKING_STEP_LABELS.map((label, index) => (
          <View
            key={label}
            className={`h-[5px] flex-1 rounded-[3px] ${index < currentStep ? "bg-coral" : "bg-white/20"}`}
          />
        ))}
      </View>
      <View className="mt-1.5 flex-row justify-between">
        {BOOKING_STEP_LABELS.map((label, index) => (
          <Text
            key={label}
            className={`text-[10.5px] ${
              index === currentStep - 1 ? "font-sans-bold text-white" : "font-sans-medium text-white/60"
            }`}
          >
            {label}
          </Text>
        ))}
      </View>

      {pin ? (
        <View
          className="mt-3.5 flex-row items-center justify-between rounded-2xl bg-white/10 px-3.5 py-3"
          accessible
          accessibilityLabel={`PIN para iniciar: ${pin.split("").join(" ")}. Déselo al profesional al llegar`}
        >
          <View>
            <Text className="font-sans text-xs text-white/70">PIN para iniciar</Text>
            <Text className="font-sans text-[11px] text-white/70">Déselo al profesional al llegar</Text>
          </View>
          <Text className="font-display text-[26px] tracking-[8px] text-white">{pin}</Text>
        </View>
      ) : null}

      <View className="mt-3 flex-row gap-2">
        {conversationUuid ? (
          <Pressable
            onPress={() => onOpenChat(conversationUuid)}
            accessibilityRole="button"
            accessibilityLabel={`Abrir el chat con ${professionalName}`}
            className="min-h-[44px] flex-1 flex-row items-center justify-center gap-1.5 rounded-[14px] bg-coral active:opacity-90"
          >
            <MessageCircle color="#ffffff" size={17} />
            <Text className="font-sans-bold text-sm text-white">Chat</Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => onOpenDetail(booking.uuid)}
          accessibilityRole="button"
          className="min-h-[44px] flex-1 items-center justify-center rounded-[14px] bg-white/10 active:opacity-90"
        >
          <Text className="font-sans-bold text-sm text-white">Ver detalle</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default NextBookingCard;
