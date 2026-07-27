import React from "react";
import { Clock } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { shortDate, timeLabel } from "@/utils/utils";
import StatusBadge from "@/components/ui/status-badge";
import Avatar from "@/components/client/dashboard/avatar";
import type { ClientBooking } from "@/components/client/use-client-dashboard";

interface Props {
  b: ClientBooking;
  onPress: () => void;
}

/** Fila de una reserva activa (lista vertical). */
const BookingRow: React.FC<Props> = ({ b, onPress }) => (
  <Pressable
    onPress={onPress}
    className="flex-row items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3 active:opacity-90"
  >
    <Avatar
      src={b.professional.pictureProfile}
      f={b.professional.firstname}
      l={b.professional.lastname}
      size={44}
    />
    <View className="flex-1">
      <Text className="font-sans text-sm font-bold text-ink" numberOfLines={1}>
        {b.service?.title ?? b.title}
      </Text>
      <View className="mt-0.5 flex-row items-center gap-1">
        <Clock color="#1e1b2e73" size={12} />
        <Text className="font-sans text-xs text-ink/55">
          {shortDate(b.scheduledAt)}, {timeLabel(b.scheduledAt)}
        </Text>
      </View>
    </View>
    <StatusBadge status={b.status} size="sm" />
  </Pressable>
);

export default BookingRow;
