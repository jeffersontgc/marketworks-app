import React from "react";
import { View, Text, Pressable } from "@/tw";
import { BookingStatus } from "@/graphql/enums";
import { formatCordoba, timeLabel } from "@/utils/utils";
import StatusBadge from "@/components/ui/status-badge";
import Check from "@/components/ui/check";
import Avatar from "@/components/client/dashboard/avatar";
import type { ClientBooking } from "@/components/client/use-client-dashboard";

interface Props {
  b: ClientBooking;
  onPress: () => void;
}

/** Card de una reserva de hoy (tira horizontal). La activa va resaltada. */
const TodayCard: React.FC<Props> = ({ b, onPress }) => {
  const active =
    b.status === BookingStatus.InProgress ||
    b.status === BookingStatus.OnTheWay;
  return (
    <Pressable
      onPress={onPress}
      style={{ width: 260 }}
      className={`rounded-3xl p-5 active:opacity-90 ${
        active ? "bg-ink" : "border border-ink/10 bg-white"
      }`}
    >
      <View className="flex-row items-center justify-between">
        <StatusBadge status={b.status} size="sm" />
        <Text
          className={`font-sans-bold text-sm ${active ? "text-coral" : "text-ink/70"}`}
        >
          {timeLabel(b.scheduledAt)}
        </Text>
      </View>
      <Text
        className={`mt-4 font-sans-bold text-lg ${active ? "text-white" : "text-ink"}`}
        numberOfLines={1}
      >
        {b.service?.title ?? b.title}
      </Text>
      <View className="mt-2 flex-row items-center gap-2">
        <Avatar
          src={b.professional.pictureProfile}
          f={b.professional.firstname}
          l={b.professional.lastname}
          size={26}
        />
        <View className="flex-row items-center gap-1 shrink">
          <Text
            className={`shrink font-sans text-sm ${active ? "text-white/80" : "text-ink/70"}`}
            numberOfLines={1}
          >
            {b.professional.firstname} {b.professional.lastname}
          </Text>
          <Check verified={!!b.professional.isVerified} size="sm" />
        </View>
      </View>
      <Text
        className={`mt-4 font-display text-2xl ${active ? "text-coral" : "text-ink"}`}
      >
        {b.totalPrice != null ? formatCordoba(b.totalPrice) : "A convenir"}
      </Text>
    </Pressable>
  );
};

export default TodayCard;
