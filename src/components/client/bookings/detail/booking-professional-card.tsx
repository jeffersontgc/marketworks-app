import React from "react";
import { Linking } from "react-native";
import { ChevronRight, MapPin, MessageSquare, Phone, Star } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { getInitials, whatsappLink } from "@/utils/utils";
import StatusBadge from "@/components/ui/status-badge";
import Check from "@/components/ui/check";
import type { ClientBookingDetail } from "./types";

const CORAL = "#ff6a4c";
const WHATSAPP_GREEN = "#25D366";

interface Props {
  booking: ClientBookingDetail;
  location: string;
  /** Mostrar teléfono/WhatsApp (solo mientras hay que coordinar). */
  canContact: boolean;
  onOpenProfile: () => void;
}

/** Profesional contratado: toca la cabecera para ver su perfil; contacto directo si aplica. */
const BookingProfessionalCard: React.FC<Props> = ({
  booking,
  location,
  canContact,
  onOpenProfile,
}) => {
  const professional = booking.professional;
  const fullName = `${professional.firstname} ${professional.lastname}`;
  const phone = canContact ? professional.phone : null;

  return (
    <View className="rounded-3xl border border-ink/10 bg-white p-5">
      <View className="flex-row items-start justify-between gap-2">
        <Text className="flex-1 font-display text-lg text-ink" numberOfLines={2}>
          {booking.service?.title ?? booking.title}
        </Text>
        <StatusBadge status={booking.status} size="sm" />
      </View>

      <Pressable
        onPress={onOpenProfile}
        accessibilityRole="button"
        accessibilityLabel={`Ver perfil de ${fullName}`}
        className="mt-4 flex-row items-center gap-3 active:opacity-80"
      >
        <View className="h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-ink">
          {professional.pictureProfile ? (
            <Image source={professional.pictureProfile} style={{ width: 56, height: 56 }} />
          ) : (
            <Text className="font-display text-base text-white">
              {getInitials(professional.firstname, professional.lastname)}
            </Text>
          )}
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-1.5">
            <Text className="shrink font-sans-bold text-base text-ink" numberOfLines={1}>
              {fullName}
            </Text>
            <Check verified={!!professional.isVerified} size="sm" />
          </View>
          <View className="mt-0.5 flex-row flex-wrap items-center gap-x-2 gap-y-0.5">
            {professional.reviewsCount ? (
              <View className="flex-row items-center gap-0.5">
                <Star color={CORAL} fill={CORAL} size={13} />
                <Text className="font-sans text-xs text-ink/60">
                  {professional.rating?.toFixed(1)} ({professional.reviewsCount})
                </Text>
              </View>
            ) : null}
            {location ? (
              <View className="flex-row items-center gap-1">
                <MapPin color="#1e1b2e73" size={12} />
                <Text className="font-sans text-xs text-ink/45">{location}</Text>
              </View>
            ) : null}
          </View>
        </View>
        <ChevronRight color="#1e1b2e66" size={20} />
      </Pressable>

      {phone ? (
        <View className="mt-4 flex-row flex-wrap gap-2 border-t border-ink/10 pt-4">
          <Pressable
            onPress={() => Linking.openURL(`tel:${phone}`)}
            accessibilityRole="button"
            accessibilityLabel={`Llamar a ${fullName}`}
            className="flex-row items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 active:opacity-80"
          >
            <Phone color="#1e1b2e" size={16} />
            <Text className="font-sans-medium text-sm text-ink">{phone}</Text>
          </Pressable>
          <Pressable
            onPress={() => Linking.openURL(whatsappLink(phone))}
            accessibilityRole="button"
            accessibilityLabel={`Escribir por WhatsApp a ${fullName}`}
            className="flex-row items-center gap-2 rounded-full px-4 py-2.5 active:opacity-80"
            style={{ backgroundColor: WHATSAPP_GREEN }}
          >
            <MessageSquare color="#ffffff" size={16} />
            <Text className="font-sans-bold text-sm text-white">WhatsApp</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
};

export default BookingProfessionalCard;
