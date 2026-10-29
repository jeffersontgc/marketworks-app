import React from "react";
import { Calendar, Clock3, Tag, UserRound, Wallet, type LucideIcon } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import ServicePhoto from "@/components/ui/service-photo";
import StatusBadge from "@/components/ui/status-badge";
import Check from "@/components/ui/check";
import { formatBookingPrice, timeLabel } from "@/utils/utils";
import { NEGOTIABLE_PRICE } from "@/utils/data";
import { getRelativeDayLabel, getTimeUntilLabel } from "@/components/client/bookings/bookings.helpers";
import type { ClientBookingDetail } from "./types";

const ROW_ICON_COLOR = "#1e1b2e9e";

interface ReceiptRowProps {
  icon: LucideIcon;
  label: string;
  isFirst?: boolean;
  children: React.ReactNode;
}

const ReceiptRow: React.FC<ReceiptRowProps> = ({ icon: Icon, label, isFirst, children }) => (
  <View
    className={`flex-row items-center justify-between gap-3 py-3 ${isFirst ? "" : "border-t border-ink/[0.06]"}`}
  >
    <View className="flex-row items-center gap-2">
      <Icon color={ROW_ICON_COLOR} size={16} />
      <Text className="font-sans text-sm text-ink/60">{label}</Text>
    </View>
    {children}
  </View>
);

interface BookingReceiptCardProps {
  booking: ClientBookingDetail;
  onOpenProfile: () => void;
}

/**
 * La reserva como un recibo (propuesta B): servicio y estado arriba, un corte
 * punteado y las filas de profesional, fecha, hora, modalidad y total.
 */
const BookingReceiptCard: React.FC<BookingReceiptCardProps> = ({ booking, onOpenProfile }) => {
  const professional = booking.professional;
  const fullName = `${professional.firstname} ${professional.lastname}`;
  const timeUntil = getTimeUntilLabel(booking.scheduledAt);
  const hasAgreedPrice = booking.totalPrice != null && booking.totalPrice > 0;

  return (
    <View className="overflow-hidden rounded-[22px] border border-ink/[0.06] bg-white">
      <View className="flex-row items-center gap-3 p-4">
        <View className="h-14 w-14 overflow-hidden rounded-2xl">
          <ServicePhoto uri={booking.service?.photo} fill />
        </View>
        <View className="min-w-0 flex-1 gap-1.5">
          <Text className="font-display text-[17px] leading-tight text-ink" numberOfLines={2}>
            {booking.service?.title ?? booking.title}
          </Text>
          <StatusBadge status={booking.status} size="sm" />
        </View>
      </View>

      {/* Corte del recibo: línea punteada con muescas a los lados. */}
      <View className="h-[18px] justify-center">
        <View className="mx-4 border-t-2 border-dashed border-ink/10" />
        <View className="absolute -left-2.5 h-[18px] w-[18px] rounded-full bg-cloud" />
        <View className="absolute -right-2.5 h-[18px] w-[18px] rounded-full bg-cloud" />
      </View>

      <View className="px-4 pb-1.5 pt-1">
        <ReceiptRow icon={UserRound} label="Profesional" isFirst>
          <Pressable
            onPress={onOpenProfile}
            accessibilityRole="button"
            accessibilityLabel={`Ver perfil de ${fullName}`}
            hitSlop={8}
            className="shrink flex-row items-center gap-1.5 active:opacity-70"
          >
            <Text className="shrink text-right font-sans-bold text-sm text-ink" numberOfLines={1}>
              {fullName}
            </Text>
            <Check verified={professional.isVerified} size="sm" />
          </Pressable>
        </ReceiptRow>
        <ReceiptRow icon={Calendar} label="Fecha">
          <Text className="font-sans-bold text-sm capitalize text-ink">
            {getRelativeDayLabel(booking.scheduledAt)}
          </Text>
        </ReceiptRow>
        <ReceiptRow icon={Clock3} label="Hora">
          <Text className="font-sans-bold text-sm text-ink">
            {timeLabel(booking.scheduledAt)}
            {timeUntil ? <Text className="font-sans-medium text-ink/60">{` (${timeUntil})`}</Text> : null}
          </Text>
        </ReceiptRow>
        <ReceiptRow icon={Tag} label="Modalidad">
          <Text className="font-sans-bold text-sm text-ink">
            {booking.service?.priceType ?? NEGOTIABLE_PRICE}
          </Text>
        </ReceiptRow>
        <ReceiptRow icon={Wallet} label="Total">
          <Text
            className={`font-display text-xl ${hasAgreedPrice ? "text-ink" : "text-ink/45"}`}
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {formatBookingPrice(booking.totalPrice)}
          </Text>
        </ReceiptRow>
      </View>
    </View>
  );
};

export default BookingReceiptCard;
