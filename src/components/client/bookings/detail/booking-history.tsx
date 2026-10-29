import React from "react";
import { RotateCcw, Star, X } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { BookingStatus } from "@/graphql/enums";
import { PIN_BOOKING_STATUSES } from "@/utils/data";
import { shortDateTime } from "@/utils/utils";
import { formatElapsed } from "./booking-detail.helpers";
import type { BookingHistoryStep, CancellationSummary, ClientBookingDetail } from "./types";

const STEP_DOT_SIZE = 28;

interface StepDotProps {
  step: BookingHistoryStep;
}

const StepDot: React.FC<StepDotProps> = ({ step }) => {
  const Icon = step.state === "cancelled" ? X : step.icon;
  if (step.state === "current") {
    // Anillo coral suave alrededor del paso actual.
    return (
      <View className="-m-[5px] rounded-full bg-coral-soft p-[5px]">
        <View className="h-7 w-7 items-center justify-center rounded-full bg-ink">
          <Icon color="#ff6a4c" size={15} />
        </View>
      </View>
    );
  }
  const dotClass = {
    done: "bg-coral",
    todo: "bg-cloud",
    cancelled: "bg-destructive",
  }[step.state];
  return (
    <View className={`h-7 w-7 items-center justify-center rounded-full ${dotClass}`}>
      <Icon color={step.state === "todo" ? "#1e1b2e7a" : "#ffffff"} size={15} />
    </View>
  );
};

interface BookingHistoryProps {
  booking: ClientBookingDetail;
  steps: BookingHistoryStep[];
  cancellation: CancellationSummary;
  onRate?: () => void;
  onRebook?: () => void;
}

/**
 * La historia de la reserva (propuesta C): un paso por estado con su hora, y
 * el paso actual abierto con lo del momento (PIN, tiempo en curso, calificar
 * o el motivo de la cancelación).
 */
const BookingHistory: React.FC<BookingHistoryProps> = ({
  booking,
  steps,
  cancellation,
  onRate,
  onRebook,
}) => {
  const pin = PIN_BOOKING_STATUSES.has(booking.status) ? booking.startPin : null;
  const professionalFirstName = booking.professional.firstname;

  const renderStepDetail = (step: BookingHistoryStep) => {
    if (step.state === "current" && pin) {
      return (
        <View
          className="mt-2 flex-row items-center justify-between rounded-2xl bg-ink p-3"
          accessible
          accessibilityLabel={`PIN para iniciar: ${pin.split("").join(" ")}. Déselo al profesional al llegar`}
        >
          <View>
            <Text className="font-sans text-xs text-white/75">PIN para iniciar</Text>
            <Text className="font-sans text-xs text-white/75">Déselo al llegar</Text>
          </View>
          <Text className="font-display text-2xl tracking-[7px] text-white">{pin}</Text>
        </View>
      );
    }
    if (step.state === "current" && step.status === BookingStatus.InProgress && booking.startedAt) {
      return (
        <View className="mt-2 rounded-2xl bg-cloud p-3">
          <Text className="font-sans text-[13px] leading-snug text-ink/70">
            Lleva <Text className="font-sans-bold text-ink">{formatElapsed(booking.startedAt)}</Text>{" "}
            trabajando. Cuando termine, el profesional marcará el trabajo como completado.
          </Text>
        </View>
      );
    }
    if (step.status === BookingStatus.Completed && step.state === "done" && onRate) {
      return (
        <View className="mt-2 rounded-2xl bg-cloud p-3">
          <Text className="font-sans text-[13px] leading-snug text-ink/70">
            {`¿Cómo le fue con ${professionalFirstName}? Su calificación ayuda a otros clientes.`}
          </Text>
          <Pressable
            onPress={onRate}
            accessibilityRole="button"
            className="mt-2.5 min-h-[44px] flex-row items-center justify-center gap-2 rounded-2xl bg-coral active:opacity-90"
          >
            <Star color="#ffffff" size={18} />
            <Text className="font-sans-bold text-[15px] text-white">Calificar</Text>
          </Pressable>
        </View>
      );
    }
    if (step.state === "cancelled") {
      return (
        <View className="mt-2 rounded-2xl bg-cloud p-3">
          {cancellation.reasonLabel ? (
            <Text className="font-sans text-[13px] leading-snug text-ink/70">
              Motivo: <Text className="font-sans-bold text-ink">{cancellation.reasonLabel}</Text>
            </Text>
          ) : null}
          {cancellation.note ? (
            <Text className="mt-0.5 font-sans text-[13px] italic leading-snug text-ink/70">
              “{cancellation.note}”
            </Text>
          ) : null}
          {onRebook ? (
            <Pressable
              onPress={onRebook}
              accessibilityRole="button"
              className="mt-2.5 min-h-[44px] flex-row items-center justify-center gap-2 rounded-2xl bg-ink active:opacity-90"
            >
              <RotateCcw color="#ff6a4c" size={18} />
              <Text className="font-sans-bold text-[15px] text-white">Volver a contratar</Text>
            </Pressable>
          ) : null}
        </View>
      );
    }
    return null;
  };

  return (
    <View className="rounded-[22px] border border-ink/[0.06] bg-white px-4 pb-1 pt-4">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const label =
          step.state === "cancelled"
            ? cancellation.cancelledByClient
              ? "Cancelada por usted"
              : "Cancelada por el profesional"
            : step.label;
        return (
          <View key={`${step.status}-${index}`} className="flex-row gap-3 pb-4">
            {/* Línea que une este paso con el siguiente (coral si ya pasó). */}
            {!isLast ? (
              <View
                className={`absolute w-0.5 ${step.state === "done" ? "bg-coral" : "bg-ink/10"}`}
                style={{ left: STEP_DOT_SIZE / 2 - 1, top: STEP_DOT_SIZE, bottom: 0 }}
              />
            ) : null}
            <StepDot step={step} />
            <View className="min-w-0 flex-1">
              <View className="flex-row items-center justify-between gap-2 pt-1">
                <Text
                  className={`text-[14.5px] ${
                    step.state === "todo" ? "font-sans-medium text-ink/45" : "font-sans-bold text-ink"
                  }`}
                >
                  {label}
                </Text>
                {step.time ? (
                  <Text className="font-sans-medium text-xs text-ink/45">{shortDateTime(step.time)}</Text>
                ) : null}
              </View>
              {renderStepDetail(step)}
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default BookingHistory;
