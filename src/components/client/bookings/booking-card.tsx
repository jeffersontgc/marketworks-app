import React from "react";
import { Clock, KeyRound, Star, type LucideIcon } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { BookingStatus } from "@/graphql/enums";
import { PIN_BOOKING_STATUSES } from "@/utils/data";
import {
  formatBookingPrice,
  getInitials,
  timeLabel,
  weekdayShortDate,
} from "@/utils/utils";
import StatusBadge, { STATUS_LABEL } from "@/components/ui/status-badge";
import ServicePhoto from "@/components/ui/service-photo";
import Check from "@/components/ui/check";
import type { ClientBookingRow } from "./types";

const CORAL = "#ff6a4c";
const MUTED_ICON = "#1e1b2e66";

interface BookingHint {
  icon: LucideIcon;
  text: string;
}

/** Lo próximo que el cliente tiene que hacer con la reserva, si hay algo. */
const getBookingHint = (booking: ClientBookingRow): BookingHint | null => {
  if (PIN_BOOKING_STATUSES.has(booking.status) && booking.startPin) {
    return { icon: KeyRound, text: "PIN listo para iniciar" };
  }
  if (booking.status === BookingStatus.Completed && !booking.review) {
    return { icon: Star, text: "Califique su experiencia" };
  }
  return null;
};

interface Props {
  booking: ClientBookingRow;
  onPress: (uuid: string) => void;
}

/** Tarjeta de una reserva en "Mis reservas". Memoizada: se pinta dentro de un FlatList. */
const BookingCard: React.FC<Props> = ({ booking, onPress }) => {
  const professional = booking.professional;
  const title = booking.service?.title ?? booking.title;
  const scheduledLabel = `${weekdayShortDate(booking.scheduledAt)}, ${timeLabel(booking.scheduledAt)}`;
  const hint = getBookingHint(booking);

  return (
    <Pressable
      onPress={() => onPress(booking.uuid)}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${STATUS_LABEL(booking.status)}, ${scheduledLabel}`}
      className="overflow-hidden rounded-3xl border border-ink/10 bg-white active:opacity-90"
    >
      {/* Banner del servicio (16:9) + estado sobrepuesto */}
      <View className="relative w-full overflow-hidden" style={{ aspectRatio: 16 / 9 }}>
        <ServicePhoto uri={booking.service?.photo} fill />
        <View className="absolute right-3 top-3">
          <StatusBadge status={booking.status} size="sm" />
        </View>
      </View>

      <View className="p-4">
        <Text className="font-sans-bold text-ink" numberOfLines={1}>
          {title}
        </Text>

        <View className="mt-1.5 flex-row items-center gap-2">
          <View className="h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-ink">
            {professional.pictureProfile ? (
              <Image source={professional.pictureProfile} style={{ width: 28, height: 28 }} />
            ) : (
              <Text className="font-display text-[11px] text-white">
                {getInitials(professional.firstname, professional.lastname)}
              </Text>
            )}
          </View>
          <Text className="shrink font-sans text-sm text-ink/60" numberOfLines={1}>
            {professional.firstname} {professional.lastname}
          </Text>
          <Check verified={professional.isVerified} size="sm" />
          {professional.reviewsCount ? (
            <View className="flex-row items-center gap-0.5">
              <Star color={CORAL} fill={CORAL} size={12} />
              <Text className="font-sans text-xs text-ink/50">
                {professional.rating?.toFixed(1)}
              </Text>
            </View>
          ) : null}
        </View>

        <View className="mt-3 flex-row flex-wrap items-center gap-x-4 gap-y-1">
          <View className="flex-row items-center gap-1">
            <Clock color={MUTED_ICON} size={14} />
            <Text className="font-sans text-xs capitalize text-ink/55">{scheduledLabel}</Text>
          </View>
          <Text className="font-sans-medium text-xs text-ink/70">
            {formatBookingPrice(booking.totalPrice)}
          </Text>
        </View>

        {hint ? (
          <View className="mt-3 flex-row items-center gap-1.5 self-start rounded-full bg-coral/10 px-2.5 py-1">
            <hint.icon color={CORAL} size={14} />
            <Text className="font-sans-bold text-xs text-coral">{hint.text}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
};

export default React.memo(BookingCard);
