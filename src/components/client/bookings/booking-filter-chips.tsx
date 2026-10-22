import React from "react";
import { ScrollView } from "react-native";
import { Text, Pressable } from "@/tw";
import { CLIENT_BOOKING_FILTERS, type ClientBookingFilter } from "@/utils/data";
import type { BookingCounts } from "./types";

interface Props {
  active: ClientBookingFilter;
  counts: BookingCounts;
  onChange: (filter: ClientBookingFilter) => void;
}

/** Filtros de "Mis reservas" con el total de cada uno (todo el historial). */
const BookingFilterChips: React.FC<Props> = ({ active, counts, onChange }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={{ gap: 8 }}
    accessibilityRole="tablist"
  >
    {CLIENT_BOOKING_FILTERS.map((option) => {
      const isActive = active === option.key;
      return (
        <Pressable
          key={option.key}
          onPress={() => onChange(option.key)}
          accessibilityRole="tab"
          accessibilityState={{ selected: isActive }}
          accessibilityLabel={`${option.label}, ${counts[option.key]}`}
          className={`flex-row items-center gap-1.5 rounded-full px-4 py-2 active:opacity-80 ${
            isActive ? "bg-ink" : "border border-ink/15 bg-white"
          }`}
        >
          <Text
            className={`font-sans-medium text-sm ${isActive ? "text-white" : "text-ink/70"}`}
          >
            {option.label}
          </Text>
          <Text className={`font-sans text-xs ${isActive ? "text-white/60" : "text-ink/40"}`}>
            {counts[option.key]}
          </Text>
        </Pressable>
      );
    })}
  </ScrollView>
);

export default BookingFilterChips;
