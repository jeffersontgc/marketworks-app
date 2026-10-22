import React from "react";
import { X } from "lucide-react-native";
import { View, Text } from "@/tw";
import { BOOKING_TIMELINE_STEPS } from "@/utils/data";
import { shortDateTime } from "@/utils/utils";
import type { CancellationSummary } from "./types";

interface Props {
  isCancelled: boolean;
  currentStep: number;
  cancellation: CancellationSummary;
}

/** Banner de cancelación (quién, motivo, nota) o timeline del avance de la reserva. */
const BookingStatusSection: React.FC<Props> = ({ isCancelled, currentStep, cancellation }) => {
  if (isCancelled) {
    return (
      <View className="gap-2 rounded-3xl bg-destructive/10 p-5" accessibilityRole="summary">
        <View className="flex-row items-center gap-3">
          <X color="#dc2626" size={20} />
          <Text className="flex-1 font-sans-bold text-sm text-destructive">
            {cancellation.cancelledByClient
              ? "Usted canceló esta reserva."
              : "Esta reserva fue cancelada por el profesional."}
          </Text>
        </View>
        {cancellation.reasonLabel ? (
          <Text className="font-sans text-sm text-ink/75">
            Motivo: <Text className="font-sans-medium text-ink">{cancellation.reasonLabel}</Text>
          </Text>
        ) : null}
        {cancellation.note ? (
          <Text className="font-sans text-sm italic text-ink/65">"{cancellation.note}"</Text>
        ) : null}
        {cancellation.cancelledAt ? (
          <Text className="font-sans text-xs text-ink/50">
            {shortDateTime(cancellation.cancelledAt)}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View
      className="rounded-3xl border border-ink/10 bg-white p-5"
      accessible
      accessibilityLabel={`Estado: ${BOOKING_TIMELINE_STEPS[currentStep]?.label ?? ""}, paso ${currentStep + 1} de ${BOOKING_TIMELINE_STEPS.length}`}
    >
      <View className="flex-row items-start justify-between">
        {BOOKING_TIMELINE_STEPS.map((step, index) => {
          const isDone = index <= currentStep;
          const Icon = step.icon;
          return (
            <View key={step.status} className="flex-1 items-center">
              <View
                className={`h-9 w-9 items-center justify-center rounded-full ${
                  isDone ? "bg-coral" : "bg-mist"
                }`}
              >
                <Icon color={isDone ? "#ffffff" : "#1e1b2e66"} size={16} />
              </View>
              <Text
                className={`mt-1.5 text-center font-sans-medium text-xs ${
                  isDone ? "text-ink" : "text-ink/40"
                }`}
                numberOfLines={2}
              >
                {step.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default BookingStatusSection;
