import React from "react";
import { View, Text } from "@/tw";
import { BookingStatus } from "@/graphql/enums";
import { BOOKING_TIMELINE_STEPS } from "@/utils/data";

interface Props {
  status: BookingStatus;
}

/** Línea de tiempo compacta del estado de una reserva. */
const MiniTimeline: React.FC<Props> = ({ status }) => {
  const idx = BOOKING_TIMELINE_STEPS.findIndex((s) => s.status === status);
  return (
    <View className="flex-row items-start">
      {BOOKING_TIMELINE_STEPS.map((s, i) => {
        const done = i <= idx;
        return (
          <React.Fragment key={s.status}>
            <View className="items-center" style={{ width: 52 }}>
              <View
                className={`h-2.5 w-2.5 rounded-full ${done ? "bg-coral" : "bg-ink/15"}`}
              />
              <Text
                className={`mt-1 text-center text-[10px] font-medium ${
                  i === idx ? "text-coral" : "text-ink/40"
                }`}
              >
                {s.label}
              </Text>
            </View>
            {i < BOOKING_TIMELINE_STEPS.length - 1 ? (
              <View
                className={`mt-1 h-0.5 flex-1 ${i < idx ? "bg-coral" : "bg-ink/15"}`}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </View>
  );
};

export default MiniTimeline;
