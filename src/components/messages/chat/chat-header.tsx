import React from "react";
import { ArrowLeft, CalendarCheck } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { getInitials } from "@/utils/utils";
import Check from "@/components/ui/check";
import type { ChatParticipant } from "./chat.types";

interface Props {
  counterpart: ChatParticipant | null;
  /** Servicio que se negocia (contexto del chat). */
  serviceTitle?: string | null;
  isOtherTyping: boolean;
  isConnected: boolean;
  onBack: () => void;
  onOpenBooking?: () => void;
}

/** Encabezado del hilo: contraparte, servicio, estado ("escribiendo…" / reconectando) y reserva. */
const ChatHeader: React.FC<Props> = ({
  counterpart,
  serviceTitle,
  isOtherTyping,
  isConnected,
  onBack,
  onOpenBooking,
}) => {
  const fullName = counterpart ? `${counterpart.firstname} ${counterpart.lastname}` : "";
  const subtitle = !isConnected
    ? "Conectando…"
    : isOtherTyping
      ? "Escribiendo…"
      : (serviceTitle ?? "");

  return (
    <View className="flex-row items-center gap-2 border-b border-ink/10 bg-white px-3 py-2">
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Volver"
        className="h-10 w-10 items-center justify-center rounded-full active:opacity-70"
      >
        <ArrowLeft color="#1e1b2e" size={20} />
      </Pressable>
      <View className="h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-ink">
        {counterpart?.pictureProfile ? (
          <Image source={counterpart.pictureProfile} style={{ width: 40, height: 40 }} />
        ) : (
          <Text className="font-display text-sm text-white">
            {getInitials(counterpart?.firstname, counterpart?.lastname)}
          </Text>
        )}
      </View>
      <View className="flex-1">
        <View className="flex-row items-center gap-1">
          <Text className="shrink font-sans-bold text-ink" numberOfLines={1}>
            {fullName}
          </Text>
          <Check verified={!!counterpart?.isVerified} size="sm" />
        </View>
        {subtitle ? (
          <Text
            className={`font-sans text-xs ${isOtherTyping && isConnected ? "text-coral" : "text-ink/55"}`}
            numberOfLines={1}
            accessibilityLiveRegion="polite"
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      {onOpenBooking ? (
        <Pressable
          onPress={onOpenBooking}
          accessibilityRole="button"
          accessibilityLabel="Ver reserva"
          className="h-10 flex-row items-center gap-1 rounded-full bg-mist px-3 active:opacity-80"
        >
          <CalendarCheck color="#1e1b2e" size={16} />
          <Text className="font-sans-medium text-xs text-ink">Reserva</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

export default ChatHeader;
