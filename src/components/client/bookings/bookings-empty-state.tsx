import React from "react";
import { CalendarCheck } from "lucide-react-native";
import { View, Text } from "@/tw";
import Button from "@/components/ui/button";

interface Props {
  /** El cliente todavía no tiene ninguna reserva (no solo en este filtro). */
  hasNoBookings: boolean;
  onExplore: () => void;
}

/** Estado vacío de "Mis reservas": sin reservas en absoluto, o sin reservas en el filtro. */
const BookingsEmptyState: React.FC<Props> = ({ hasNoBookings, onExplore }) => (
  <View className="mt-6 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
    <View className="h-14 w-14 items-center justify-center rounded-2xl bg-mist">
      <CalendarCheck color="#1e1b2e66" size={28} />
    </View>
    <Text className="mt-4 text-center font-sans-bold text-ink">
      {hasNoBookings ? "Todavía no tiene reservas" : "No hay reservas en este filtro"}
    </Text>
    {hasNoBookings ? (
      <>
        <Text className="mt-1 text-center font-sans text-sm text-ink/60">
          Explore profesionales y contacte a uno para empezar.
        </Text>
        <Button className="mt-6" onPress={onExplore}>
          Explorar profesionales
        </Button>
      </>
    ) : null}
  </View>
);

export default BookingsEmptyState;
