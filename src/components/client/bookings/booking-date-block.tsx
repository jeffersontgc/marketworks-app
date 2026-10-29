import React from "react";
import { View, Text } from "@/tw";
import { getDateBlockParts } from "./bookings.helpers";

interface BookingDateBlockProps {
  scheduledAt: string;
}

/** Bloque de agenda: día de la semana, número y hora. Oscuro si la cita es hoy. */
const BookingDateBlock: React.FC<BookingDateBlockProps> = ({ scheduledAt }) => {
  const { isToday, weekday, day, time } = getDateBlockParts(scheduledAt);
  return (
    <View
      className={`w-[68px] items-center justify-center rounded-[14px] px-1 py-2 ${
        isToday ? "bg-ink" : "bg-cloud"
      }`}
    >
      <Text
        className={`font-sans-bold text-[10.5px] uppercase tracking-wider ${
          isToday ? "text-coral" : "text-ink/45"
        }`}
      >
        {weekday}
      </Text>
      <Text className={`font-display text-[22px] leading-tight ${isToday ? "text-white" : "text-ink"}`}>
        {day}
      </Text>
      <Text
        className={`font-sans-bold text-[11.5px] ${isToday ? "text-white/75" : "text-ink/60"}`}
        numberOfLines={1}
      >
        {time}
      </Text>
    </View>
  );
};

export default BookingDateBlock;
