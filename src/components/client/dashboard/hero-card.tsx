import React from "react";
import {
  PlayCircle,
  Clock,
  MapPin,
  KeyRound,
  MessageSquare,
  ArrowRight,
} from "lucide-react-native";
import { View, Text } from "@/tw";
import { PIN_BOOKING_STATUSES } from "@/utils/data";
import { weekdayLongDate, timeLabel } from "@/utils/utils";
import Button from "@/components/ui/button";
import StatusBadge from "@/components/ui/status-badge";
import Check from "@/components/ui/check";
import Avatar from "@/components/client/dashboard/avatar";
import MiniTimeline from "@/components/client/dashboard/mini-timeline";
import type { ClientBooking } from "@/components/client/use-client-dashboard";

interface Props {
  hero: ClientBooking;
  inProgress: boolean;
  onDetail: () => void;
  onOpenChat: () => void;
}

/** Tarjeta destacada: servicio en progreso o próxima reserva del cliente. */
const HeroCard: React.FC<Props> = ({
  hero,
  inProgress,
  onDetail,
  onOpenChat,
}) => (
  <View
    className={`overflow-hidden rounded-3xl border p-6 ${
      inProgress ? "border-coral/40 bg-coral/5" : "border-ink/10 bg-white"
    }`}
  >
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-1.5">
        {inProgress ? <PlayCircle color="#ff6a4c" size={16} /> : null}
        <Text
          className={`font-sans text-sm font-bold uppercase ${
            inProgress ? "text-coral" : "text-ink/50"
          }`}
        >
          {inProgress ? "Servicio en progreso" : "Próxima reserva"}
        </Text>
      </View>
      <StatusBadge status={hero.status} size="sm" />
    </View>

    <View className="mt-4 flex-row items-center gap-3">
      <Avatar
        src={hero.professional.pictureProfile}
        f={hero.professional.firstname}
        l={hero.professional.lastname}
      />
      <View className="flex-1">
        <Text className="font-display text-xl text-ink">
          {hero.service?.title ?? hero.title}
        </Text>
        <View className="mt-0.5 flex-row items-center gap-1.5">
          <Text className="font-sans text-sm text-ink/65">
            {hero.professional.firstname} {hero.professional.lastname}
          </Text>
          <Check verified={!!hero.professional.isVerified} size="sm" />
        </View>
      </View>
    </View>

    {/* meta */}
    <View className="mt-4 flex-row flex-wrap items-center gap-x-4 gap-y-2">
      <View className="flex-row items-center gap-1.5">
        <Clock color="#1e1b2e66" size={16} />
        <Text className="font-sans text-sm capitalize text-ink/70">
          {weekdayLongDate(hero.scheduledAt)}, {timeLabel(hero.scheduledAt)}
        </Text>
      </View>
      {inProgress && hero.startedAt ? (
        <View className="flex-row items-center gap-1.5">
          <PlayCircle color="#ff6a4c" size={16} />
          <Text className="font-sans text-sm font-medium text-coral">
            Iniciado {timeLabel(hero.startedAt)}
          </Text>
        </View>
      ) : null}
      {hero.address ? (
        <View className="flex-row items-center gap-1.5">
          <MapPin color="#1e1b2e66" size={16} />
          <Text
            className="font-sans text-sm text-ink/70"
            numberOfLines={1}
            style={{ maxWidth: 220 }}
          >
            {hero.address}
          </Text>
        </View>
      ) : null}
    </View>

    {/* PIN */}
    {PIN_BOOKING_STATUSES.has(hero.status) && hero.startPin ? (
      <View className="mt-4 flex-row items-center gap-3 rounded-2xl border border-coral/30 bg-white px-4 py-3">
        <KeyRound color="#ff6a4c" size={20} />
        <View>
          <Text className="font-sans text-xs text-ink/55">
            PIN para iniciar el servicio
          </Text>
          <Text className="font-display text-lg tracking-[0.3em] text-ink">
            {hero.startPin}
          </Text>
        </View>
      </View>
    ) : null}

    {/* timeline */}
    <View className="mt-6">
      <MiniTimeline status={hero.status} />
    </View>

    {/* acciones */}
    <View className="mt-6 flex-row gap-3">
      <Button className="flex-1" onPress={onDetail}>
        <Text className="font-sans text-base font-bold text-white">
          Ver detalle
        </Text>
        <ArrowRight color="#ffffff" size={16} />
      </Button>
      {hero.conversation?.uuid ? (
        <Button variant="secondary" onPress={onOpenChat}>
          <MessageSquare color="#1e1b2e" size={18} />
          <Text className="font-sans text-base font-bold text-ink">
            Abrir chat
          </Text>
        </Button>
      ) : null}
    </View>
  </View>
);

export default HeroCard;
