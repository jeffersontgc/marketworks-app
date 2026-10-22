import React from "react";
import { CalendarPlus, Clock } from "lucide-react-native";
import { View, Text } from "@/tw";
import { fullDateTime, shortDateTime } from "@/utils/utils";
import Button from "@/components/ui/button";
import BookingSectionCard from "./booking-section-card";
import type { ClientBookingDetail } from "./types";

interface Props {
  booking: ClientBookingDetail;
  /** Mostrar "Agregar al calendario" (cita futura y vigente). */
  canAddToCalendar: boolean;
  isAddingToCalendar: boolean;
  onAddToCalendar: () => void;
}

/** Fecha y hora de la cita (sin dirección: eso solo lo ve el profesional). */
const BookingScheduleCard: React.FC<Props> = ({
  booking,
  canAddToCalendar,
  isAddingToCalendar,
  onAddToCalendar,
}) => (
  <BookingSectionCard label="Fecha y hora">
    <View className="mt-3 flex-row items-center gap-2.5">
      <Clock color="#1e1b2e66" size={16} />
      <Text className="flex-1 font-sans text-sm capitalize text-ink/75">
        {fullDateTime(booking.scheduledAt)}
      </Text>
    </View>

    {canAddToCalendar ? (
      <Button
        variant="secondary"
        className="mt-4"
        loading={isAddingToCalendar}
        loadingText="Abriendo calendario…"
        onPress={onAddToCalendar}
      >
        <CalendarPlus color="#1e1b2e" size={18} />
        <Text className="font-sans-bold text-base text-ink">Agregar al calendario</Text>
      </Button>
    ) : null}

    {booking.createdAt || booking.startedAt ? (
      <View className="mt-4 flex-row flex-wrap gap-x-6 gap-y-2 border-t border-ink/10 pt-4">
        {booking.createdAt ? (
          <Text className="font-sans text-xs text-ink/50">
            Solicitada: {shortDateTime(booking.createdAt)}
          </Text>
        ) : null}
        {booking.startedAt ? (
          <Text className="font-sans text-xs text-ink/50">
            Iniciada: {shortDateTime(booking.startedAt)}
          </Text>
        ) : null}
      </View>
    ) : null}
  </BookingSectionCard>
);

export default BookingScheduleCard;
