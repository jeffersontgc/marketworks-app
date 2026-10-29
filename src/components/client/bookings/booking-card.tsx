import React from "react";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { formatBookingPrice, getInitials, timeLabel, weekdayShortDate } from "@/utils/utils";
import StatusBadge, { STATUS_LABEL } from "@/components/ui/status-badge";
import Check from "@/components/ui/check";
import BookingDateBlock from "./booking-date-block";
import BookingCardAction from "./booking-card-action";
import type { ClientBookingRow } from "./types";

interface Props {
  booking: ClientBookingRow;
  onPress: (uuid: string) => void;
  onRate: (uuid: string) => void;
}

/**
 * Reserva en "Mis reservas" (propuesta A, agenda): la fecha al frente y, a la
 * derecha, servicio, profesional, estado, precio y lo que haya que hacer.
 * Memoizada: se pinta dentro de un FlatList.
 */
const BookingCard: React.FC<Props> = ({ booking, onPress, onRate }) => {
  const professional = booking.professional;
  const title = booking.service?.title ?? booking.title;
  const hasAgreedPrice = booking.totalPrice != null && booking.totalPrice > 0;
  const scheduledLabel = `${weekdayShortDate(booking.scheduledAt)}, ${timeLabel(booking.scheduledAt)}`;

  return (
    <Pressable
      onPress={() => onPress(booking.uuid)}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${STATUS_LABEL(booking.status)}, ${scheduledLabel}`}
      className="flex-row gap-3 rounded-[20px] border border-ink/[0.06] bg-white p-3 active:opacity-90"
    >
      <BookingDateBlock scheduledAt={booking.scheduledAt} />

      <View className="min-w-0 flex-1 gap-1">
        <Text className="font-sans-bold text-[15px] text-ink" numberOfLines={1}>
          {title}
        </Text>

        <View className="flex-row items-center gap-1.5">
          <View className="h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-ink">
            {professional.pictureProfile ? (
              <Image source={professional.pictureProfile} style={{ width: 20, height: 20 }} />
            ) : (
              <Text className="font-display text-[8px] text-white">
                {getInitials(professional.firstname, professional.lastname)}
              </Text>
            )}
          </View>
          <Text className="shrink font-sans text-[12.5px] text-ink/60" numberOfLines={1}>
            {`${professional.firstname} ${professional.lastname}`}
          </Text>
          <Check verified={professional.isVerified} size="sm" />
        </View>

        {/* Estado y precio en la misma línea, debajo del profesional. */}
        <View className="mt-0.5 flex-row items-center gap-2">
          <StatusBadge status={booking.status} size="sm" />
          <Text
            className={
              hasAgreedPrice ? "font-sans-bold text-sm text-ink" : "font-sans-medium text-sm text-ink/45"
            }
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {formatBookingPrice(booking.totalPrice)}
          </Text>
        </View>

        {/* Lo del momento (PIN, Calificar, motivo…) en su propia línea. */}
        <View className="flex-row">
          <BookingCardAction booking={booking} onRate={onRate} />
        </View>
      </View>
    </Pressable>
  );
};

export default React.memo(BookingCard);
