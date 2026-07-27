import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Star,
  MapPin,
  Languages as LanguagesIcon,
  Siren,
  Briefcase,
  ArrowRight,
  UserPlus,
  UserCheck,
  type LucideIcon,
} from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { formatPrice, formatCordoba, getInitials } from "@/utils/utils";
import Check from "@/components/ui/check";
import Loader from "@/components/ui/loader";
import { useRegisterView } from "@/hook/useRegisterView";
import { useFollow } from "@/components/client/use-follow";
import FavoriteHeart from "@/components/client/favorite-heart";
import { useFavorites } from "@/components/client/use-favorites";
import {
  useProfessionalProfile,
  type ProfileServiceItem,
} from "@/components/client/use-professional-profile";

const StatBadge: React.FC<{ icon: LucideIcon; children: React.ReactNode }> = ({
  icon: Icon,
  children,
}) => (
  <View className="flex-row items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5">
    <Icon color="#ff6a4c" size={16} />
    <Text className="font-sans text-sm font-medium text-ink">{children}</Text>
  </View>
);

/** Perfil público del profesional (port de `components/client/professional-profile-view.tsx`). */
const ProfessionalProfileView: React.FC = () => {
  const router = useRouter();
  const { loading, pro, services, svcLoading, location, languages } =
    useProfessionalProfile();

  // Métrica: registra la vista del perfil (una vez, silenciosa).
  useRegisterView({ type: "PROFILE", professionalUuid: pro?.uuid });

  // Seguir / dejar de seguir (UI optimista + contador).
  const { isFollowing, followersCount, toggle } = useFollow(
    pro?.uuid,
    pro?.followersCount ?? 0,
  );
  const { isProfessionalFavorite, toggleProfessional } = useFavorites();

  if (loading && !pro) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <Loader label="Cargando perfil…" className="flex-1" />
      </SafeAreaView>
    );
  }
  if (!pro) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <Text className="font-sans font-bold text-ink">Profesional no encontrado</Text>
          <Pressable
            onPress={() => router.push("/client/explore")}
            className="flex-row items-center gap-1 active:opacity-70"
          >
            <ArrowLeft color="#1e1b2e" size={16} />
            <Text className="font-sans text-sm font-bold text-ink">Volver a explorar</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const Header = (
    <View className="gap-4 pb-2">
      <Pressable
        onPress={() => router.push("/client/explore")}
        className="flex-row items-center gap-1 self-start py-2 active:opacity-70"
      >
        <ArrowLeft color="#1e1b2e" size={18} />
        <Text className="font-sans text-sm font-bold text-ink">Volver a explorar</Text>
      </Pressable>

      <View className="rounded-3xl border border-ink/10 bg-white p-6">
        <View className="flex-row items-center gap-4">
          <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-ink">
            {pro.pictureProfile ? (
              <Image source={pro.pictureProfile} style={{ width: 80, height: 80 }} />
            ) : (
              <Text className="font-display text-2xl text-white">
                {getInitials(pro.firstname, pro.lastname) || "?"}
              </Text>
            )}
          </View>
          <View className="flex-1">
            <View className="flex-row items-center gap-2">
              <Text className="font-display text-2xl text-ink" numberOfLines={1}>
                {pro.firstname} {pro.lastname}
              </Text>
              <Check verified={!!pro.isVerified} size="sm" />
            </View>
            <View className="mt-0.5 flex-row flex-wrap items-center gap-1">
              <Text className="font-sans text-sm text-ink/65">
                {pro.workType?.name ?? "Profesional"}
              </Text>
              {location ? (
                <View className="flex-row items-center gap-0.5">
                  <Text className="font-sans text-sm text-ink/65"> · </Text>
                  <MapPin color="#1e1b2e73" size={13} />
                  <Text className="font-sans text-sm text-ink/65">{location}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        {/* Seguir + contador de seguidores */}
        <View className="mt-4 flex-row items-center gap-3">
          <Pressable
            onPress={toggle}
            className={`flex-row items-center gap-1.5 rounded-full px-4 py-2 active:opacity-85 ${
              isFollowing ? "border border-ink/15 bg-white" : "bg-ink"
            }`}
          >
            {isFollowing ? (
              <UserCheck color="#1e1b2e" size={16} />
            ) : (
              <UserPlus color="#ffffff" size={16} />
            )}
            <Text
              className={`font-sans text-sm font-bold ${
                isFollowing ? "text-ink" : "text-white"
              }`}
            >
              {isFollowing ? "Siguiendo" : "Seguir"}
            </Text>
          </Pressable>
          <Text className="font-sans text-sm text-ink/60">
            {followersCount}{" "}
            {followersCount === 1 ? "seguidor" : "seguidores"}
          </Text>
          <View className="ml-auto">
            <FavoriteHeart
              size={22}
              active={isProfessionalFavorite(pro.uuid)}
              onPress={() => toggleProfessional(pro.uuid)}
            />
          </View>
        </View>

        <View className="mt-5 flex-row flex-wrap gap-2">
          {pro.reviewsCount > 0 ? (
            <StatBadge icon={Star}>
              {Number(pro.rating).toFixed(1)} · {pro.reviewsCount}{" "}
              {pro.reviewsCount === 1 ? "reseña" : "reseñas"}
            </StatBadge>
          ) : null}
          {pro.handlesEmergencies ? (
            <StatBadge icon={Siren}>Atiende emergencias</StatBadge>
          ) : null}
          {languages.length > 0 ? (
            <StatBadge icon={LanguagesIcon}>
              {pro.isBilingual ? "Bilingüe · " : ""}
              {languages.join(", ")}
            </StatBadge>
          ) : null}
        </View>

        {pro.description ? (
          <Text className="mt-4 border-t border-ink/10 pt-4 font-sans text-sm leading-relaxed text-ink/70">
            {pro.description}
          </Text>
        ) : null}
      </View>

      <Text className="font-display text-lg text-ink">
        Servicios{" "}
        <Text className="font-sans text-base text-ink/45">({services.length})</Text>
      </Text>

      {svcLoading && services.length === 0 ? (
        <Loader label="Cargando servicios…" className="min-h-[160px]" />
      ) : null}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <FlatList
        data={services}
        keyExtractor={(s) => s.uuid}
        ListHeaderComponent={Header}
        contentContainerStyle={{ padding: 20, gap: 12 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !svcLoading ? (
            <View className="rounded-3xl border border-dashed border-ink/15 bg-white p-8">
              <Text className="text-center font-sans text-sm text-ink/55">
                Este profesional todavía no publicó servicios.
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item }: { item: ProfileServiceItem }) => (
          <Pressable
            onPress={() => router.push(`/client/explore/${item.uuid}`)}
            className="rounded-3xl border border-ink/10 bg-white p-5 active:opacity-90"
          >
            <View className="flex-row items-center gap-2">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-mist">
                <Briefcase color="#1e1b2e80" size={16} />
              </View>
              <Text className="flex-1 font-sans font-bold text-ink" numberOfLines={1}>
                {item.title}
              </Text>
            </View>
            {item.work?.name ? (
              <Text className="mt-2 font-sans text-xs font-medium text-ink/45">
                {item.work.name}
              </Text>
            ) : null}
            <Text className="mt-1 font-sans text-sm text-ink/65" numberOfLines={2}>
              {item.description}
            </Text>
            <View className="mt-4 flex-row items-center justify-between">
              {item.promoActive &&
              item.basePrice != null &&
              item.effectivePrice != null ? (
                <View>
                  <View className="flex-row items-center gap-2">
                    <Text className="font-sans text-xs text-ink/45 line-through">
                      {formatCordoba(item.basePrice)}
                    </Text>
                    <View className="rounded-full bg-coral px-2 py-0.5">
                      <Text className="font-sans-bold text-[10px] text-white">
                        -{Math.round((1 - item.effectivePrice / item.basePrice) * 100)}%
                      </Text>
                    </View>
                  </View>
                  <Text className="font-display text-lg text-coral">
                    {formatCordoba(item.effectivePrice)}
                  </Text>
                </View>
              ) : (
                <View>
                  <Text className="font-sans text-xs text-ink/45">Desde</Text>
                  <Text className="font-display text-lg text-ink">
                    {formatPrice(item)}
                  </Text>
                </View>
              )}
              <View className="flex-row items-center gap-1">
                <Text className="font-sans text-sm font-bold text-ink">Ver detalle</Text>
                <ArrowRight color="#1e1b2e" size={16} />
              </View>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
};

export default ProfessionalProfileView;
