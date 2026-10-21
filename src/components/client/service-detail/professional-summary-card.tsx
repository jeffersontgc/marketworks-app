import React from "react";
import {
  Award,
  Home,
  Languages,
  MapPinned,
  ShieldCheck,
  Siren,
  Star,
  type LucideIcon,
} from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { getInitials } from "@/utils/utils";
import Check from "@/components/ui/check";
import type { ServiceDetail, ServiceHighlights } from "./types";

interface StatBadgeProps {
  icon: LucideIcon;
  children: React.ReactNode;
}

const StatBadge: React.FC<StatBadgeProps> = ({ icon: Icon, children }) => (
  <View className="flex-row items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5">
    <Icon color="#ff6a4c" size={16} />
    <Text className="font-sans-medium text-sm text-ink">{children}</Text>
  </View>
);

interface ProfessionalSummaryCardProps {
  service: ServiceDetail;
  highlights: ServiceHighlights;
  locationLabel: string;
  onOpenProfessional: () => void;
}

/** Cabecera del profesional (avatar, nombre, oficio, ubicación) + badges resumidos. */
const ProfessionalSummaryCard: React.FC<ProfessionalSummaryCardProps> = ({
  service,
  highlights,
  locationLabel,
  onOpenProfessional,
}) => {
  const professional = service.professional;
  const fullName = `${professional.firstname} ${professional.lastname}`;
  const reviewsCount = professional.reviewsCount ?? 0;

  return (
    <View className="rounded-3xl border border-ink/10 bg-white p-6">
      <Pressable
        onPress={onOpenProfessional}
        accessibilityRole="button"
        accessibilityLabel={`Ver perfil de ${fullName}`}
        className="flex-row items-center gap-4 active:opacity-80"
      >
        <View className="h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-ink">
          {professional.pictureProfile ? (
            <Image source={professional.pictureProfile} style={{ width: 64, height: 64 }} />
          ) : (
            <Text className="font-display text-lg text-white">
              {getInitials(professional.firstname, professional.lastname) || "?"}
            </Text>
          )}
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-1.5">
            <Text className="shrink font-display text-2xl text-ink" numberOfLines={1}>
              {fullName}
            </Text>
            <Check verified={!!professional.isVerified} size="sm" />
          </View>
          <View className="mt-1 flex-row flex-wrap items-center gap-1">
            <Text className="font-sans text-sm text-ink/65">
              {service.work?.name ?? service.title}
            </Text>
            {locationLabel ? (
              <View className="flex-row items-center gap-0.5">
                <Text className="font-sans text-sm text-ink/65"> · </Text>
                <MapPinned color="#1e1b2e73" size={13} />
                <Text className="font-sans text-sm text-ink/65">{locationLabel}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </Pressable>

      <View className="mt-5 flex-row flex-wrap gap-2">
        {reviewsCount > 0 ? (
          <StatBadge icon={Star}>
            {Number(professional.rating ?? 0).toFixed(1)} · {reviewsCount}{" "}
            {reviewsCount === 1 ? "reseña" : "reseñas"}
          </StatBadge>
        ) : null}
        {professional.isVerified ? <StatBadge icon={ShieldCheck}>Verificado</StatBadge> : null}
        {highlights.yearsOfExperience != null ? (
          <StatBadge icon={Award}>{highlights.yearsOfExperience} años de experiencia</StatBadge>
        ) : null}
        {highlights.isHomeService ? <StatBadge icon={Home}>A domicilio</StatBadge> : null}
        {highlights.handlesEmergencies ? (
          <StatBadge icon={Siren}>Atiende emergencias</StatBadge>
        ) : null}
        {highlights.hasWarranty ? <StatBadge icon={ShieldCheck}>Con garantía</StatBadge> : null}
        {highlights.languages.length > 0 ? (
          <StatBadge icon={Languages}>
            {professional.isBilingual ? "Bilingüe · " : ""}
            {highlights.languages.join(", ")}
          </StatBadge>
        ) : null}
      </View>
    </View>
  );
};

export default ProfessionalSummaryCard;
