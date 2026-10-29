import React from "react";
import { Info, KeyRound, MessageCircle, Star, Timer, type LucideIcon } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { BookingStatus } from "@/graphql/enums";
import { PIN_BOOKING_STATUSES } from "@/utils/data";
import { timeLabel } from "@/utils/utils";
import { getCancellationReasonLabel } from "./bookings.helpers";
import type { ClientBookingRow } from "./types";

const MAX_STARS = 5;
const STAR_COLOR = "#f5a524";
const MUTED_ICON = "#1e1b2e9e";

interface BookingNoteProps {
  icon: LucideIcon;
  text: string;
}

const BookingNote: React.FC<BookingNoteProps> = ({ icon: Icon, text }) => (
  <View className="shrink flex-row items-center gap-1">
    <Icon color={MUTED_ICON} size={13} />
    <Text className="shrink font-sans text-xs text-ink/60" numberOfLines={1}>
      {text}
    </Text>
  </View>
);

interface BookingCardActionProps {
  booking: ClientBookingRow;
  /** "Calificar": abre la ventana de calificación. */
  onRate: (uuid: string) => void;
}

/**
 * Lo del momento, junto al estado: el PIN para iniciar, "Calificar", la
 * calificación dada, el motivo de la cancelación o en qué va la negociación.
 */
const BookingCardAction: React.FC<BookingCardActionProps> = ({ booking, onRate }) => {
  const { status } = booking;

  if (PIN_BOOKING_STATUSES.has(status) && booking.startPin) {
    return (
      <View
        accessible
        accessibilityLabel={`PIN para iniciar ${booking.startPin.split("").join(" ")}`}
        className="min-h-[32px] flex-row items-center gap-1.5 rounded-[10px] bg-ink px-2.5"
      >
        <KeyRound color="#ff6a4c" size={14} />
        <Text className="font-sans-bold text-xs tracking-[1.5px] text-white">
          {`PIN ${booking.startPin}`}
        </Text>
      </View>
    );
  }

  if (status === BookingStatus.Completed && !booking.review) {
    return (
      <Pressable
        onPress={() => onRate(booking.uuid)}
        accessibilityRole="button"
        accessibilityLabel={`Calificar a ${booking.professional.firstname}`}
        hitSlop={6}
        className="min-h-[32px] flex-row items-center gap-1.5 rounded-[10px] bg-coral-soft px-2.5 active:opacity-80"
      >
        <Star color="#f2552f" size={14} />
        <Text className="font-sans-bold text-xs text-coral-dark">Calificar</Text>
      </Pressable>
    );
  }

  if (status === BookingStatus.Completed && booking.review) {
    const rating = booking.review.rating;
    return (
      <View
        accessible
        accessibilityLabel={`Su calificación: ${rating} de ${MAX_STARS}`}
        className="flex-row items-center gap-1"
      >
        <Text className="font-sans text-xs text-ink/60">Su calificación</Text>
        <View className="flex-row gap-px">
          {Array.from({ length: MAX_STARS }, (_, index) => (
            <Star
              key={index}
              color={STAR_COLOR}
              fill={STAR_COLOR}
              size={13}
              style={{ opacity: index < rating ? 1 : 0.25 }}
            />
          ))}
        </View>
      </View>
    );
  }

  if (status === BookingStatus.Cancelled) {
    const reason = getCancellationReasonLabel(booking);
    return reason ? <BookingNote icon={Info} text={reason} /> : null;
  }

  if (status === BookingStatus.Pending) {
    return <BookingNote icon={MessageCircle} text="Negociando precio" />;
  }

  if (status === BookingStatus.InProgress && booking.startedAt) {
    return <BookingNote icon={Timer} text={`Desde las ${timeLabel(booking.startedAt)}`} />;
  }

  return null;
};

export default BookingCardAction;
