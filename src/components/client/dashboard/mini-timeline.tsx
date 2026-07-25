import React from "react";
import { View, Text } from "@/tw";
import { BookingStatus } from "@/graphql/enums";
import { BOOKING_TIMELINE_STEPS } from "@/utils/data";

interface Props {
  status: BookingStatus;
}

/** Labels cortos por paso (evitan el salto de línea de "En progreso"/"Completada"). */
const SHORT_LABEL: Partial<Record<BookingStatus, string>> = {
  [BookingStatus.Pending]: "Solicitada",
  [BookingStatus.Accepted]: "Aceptada",
  [BookingStatus.OnTheWay]: "Camino",
  [BookingStatus.InProgress]: "En curso",
  [BookingStatus.Completed]: "Completa",
};

/**
 * Progreso del estado de una reserva: punto + label corto por paso, conector
 * entre pasos. Labels de 1 línea (numberOfLines) → nunca rompen el layout.
 */
const MiniTimeline: React.FC<Props> = ({ status }) => {
  const idx = BOOKING_TIMELINE_STEPS.findIndex((s) => s.status === status);
  return (
    <View className="flex-row items-start">
      {BOOKING_TIMELINE_STEPS.map((s, i) => {
        const done = i <= idx;
        const current = i === idx;
        return (
          <React.Fragment key={s.status}>
            <View className="items-center" style={{ width: 58 }}>
              <View
                className={`rounded-full ${done ? "bg-coral" : "bg-ink/15"} ${
                  current ? "h-3.5 w-3.5" : "h-2.5 w-2.5"
                }`}
              />
              <Text
                numberOfLines={1}
                className={`mt-1.5 text-center text-[10px] ${
                  current ? "font-sans-bold text-coral" : "font-sans text-ink/40"
                }`}
              >
                {SHORT_LABEL[s.status] ?? s.label}
              </Text>
            </View>
            {i < BOOKING_TIMELINE_STEPS.length - 1 ? (
              <View
                className={`mt-1.5 h-0.5 flex-1 rounded-full ${
                  i < idx ? "bg-coral" : "bg-ink/15"
                }`}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </View>
  );
};

export default MiniTimeline;
