import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { useQuery, NetworkStatus } from "@apollo/client";
import { ArrowLeft, Heart, Star, MapPin } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { useAuth } from "@/context/auth";
import { MY_FAVORITE_SERVICES, MY_FAVORITE_PROFESSIONALS } from "@/utils/querys";
import { formatPrice, formatCordoba, getInitials } from "@/utils/utils";
import ServicePhoto from "@/components/ui/service-photo";
import Check from "@/components/ui/check";
import Loader from "@/components/ui/loader";
import ListFooter from "@/components/ui/list-footer";
import FavoriteHeart from "@/components/client/favorite-heart";
import { useFavorites } from "@/components/client/use-favorites";

const PAGE_SIZE = 10;

type Tab = "services" | "professionals";

interface FavService {
  uuid: string;
  title: string;
  photo?: string | null;
  priceType: string;
  basePrice?: number | null;
  currency: string;
  promoActive?: boolean | null;
  effectivePrice?: number | null;
  professional: {
    uuid: string;
    firstname: string;
    lastname: string;
    pictureProfile?: string | null;
    isVerified?: boolean | null;
    rating?: number | null;
    city?: { name: string } | null;
  };
}

interface FavPro {
  uuid: string;
  professionalUuid: string;
  firstname: string;
  lastname: string;
  pictureProfile?: string | null;
  isVerified: boolean;
  profession?: string | null;
  cityName?: string | null;
  rating: number;
  reviewsCount: number;
}

/** Mis favoritos: pestañas Servicios | Profesionales, con scroll infinito. */
const FavoritesView: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { isServiceFavorite, isProfessionalFavorite, toggleService, toggleProfessional } =
    useFavorites();
  const [tab, setTab] = React.useState<Tab>("services");

  const svcQuery = useQuery(MY_FAVORITE_SERVICES, {
    variables: { userUuid: user?.uuid ?? "", page: 1, take: PAGE_SIZE },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });
  const proQuery = useQuery(MY_FAVORITE_PROFESSIONALS, {
    variables: { userUuid: user?.uuid ?? "", page: 1, take: PAGE_SIZE },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });

  // Al volver a la pantalla (pudo marcar/desmarcar en explore) recarga ambas.
  useFocusEffect(
    React.useCallback(() => {
      if (!user?.uuid) return;
      svcQuery.refetch();
      proQuery.refetch();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.uuid]),
  );

  // Los desmarcados se ocultan al instante (la caché del hook es la verdad).
  const services: FavService[] = (
    svcQuery.data?.myFavoriteServices?.data ?? []
  ).filter((s: FavService) => isServiceFavorite(s.uuid));
  const pros: FavPro[] = (
    proQuery.data?.myFavoriteProfessionals?.data ?? []
  ).filter((p: FavPro) => isProfessionalFavorite(p.professionalUuid));

  const active = tab === "services" ? svcQuery : proQuery;
  const rootKey = tab === "services" ? "myFavoriteServices" : "myFavoriteProfessionals";
  const nextPage: number | null = active.data?.[rootKey]?.nextPage ?? null;
  const loadingMore = active.networkStatus === NetworkStatus.fetchMore;
  const refreshing = active.networkStatus === NetworkStatus.refetch;

  const loadMore = React.useCallback(() => {
    if (nextPage == null || loadingMore) return;
    void active.fetchMore({
      variables: { page: nextPage },
      updateQuery: (prev: any, { fetchMoreResult }: any) => {
        if (!fetchMoreResult) return prev;
        return {
          [rootKey]: {
            ...fetchMoreResult[rootKey],
            data: [
              ...(prev?.[rootKey]?.data ?? []),
              ...(fetchMoreResult?.[rootKey]?.data ?? []),
            ],
          },
        };
      },
    });
  }, [nextPage, loadingMore, active, rootKey]);

  const Header = (
    <View className="gap-4 pb-2">
      <Pressable
        onPress={() => router.back()}
        className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
      >
        <ArrowLeft color="#1e1b2e" size={18} />
        <Text className="font-sans text-sm font-bold text-ink">Volver</Text>
      </Pressable>
      <View>
        <Text className="font-display text-3xl text-ink">Mis favoritos</Text>
        <Text className="mt-1 font-sans text-base text-ink/70">
          Sus servicios y profesionales guardados.
        </Text>
      </View>

      {/* Pestañas */}
      <View className="flex-row rounded-2xl bg-mist p-1">
        {(
          [
            { key: "services", label: "Servicios" },
            { key: "professionals", label: "Profesionales" },
          ] as { key: Tab; label: string }[]
        ).map((t) => (
          <Pressable
            key={t.key}
            onPress={() => setTab(t.key)}
            className={`flex-1 items-center rounded-xl py-2.5 ${
              tab === t.key ? "bg-white" : ""
            }`}
          >
            <Text
              className={`font-sans text-sm font-bold ${
                tab === t.key ? "text-ink" : "text-ink/50"
              }`}
            >
              {t.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const EmptyState = (
    <View className="mt-6 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
      <View className="h-14 w-14 items-center justify-center rounded-2xl bg-mist">
        <Heart color="#1e1b2e66" size={28} />
      </View>
      <Text className="mt-4 font-sans font-bold text-ink">
        Aún no tiene favoritos
      </Text>
      <Text className="mt-1 text-center font-sans text-sm text-ink/60">
        {tab === "services"
          ? "Toque el corazón de un servicio para guardarlo aquí."
          : "Toque el corazón de un profesional para guardarlo aquí."}
      </Text>
    </View>
  );

  const renderService = ({ item }: { item: FavService }) => {
    const pro = item.professional;
    return (
      <Pressable
        onPress={() => router.push(`/client/explore/${item.uuid}`)}
        className="overflow-hidden rounded-3xl border border-ink/10 bg-white active:opacity-90"
      >
        <View className="relative w-full" style={{ aspectRatio: 16 / 9 }}>
          <ServicePhoto uri={item.photo} fill />
          {item.promoActive &&
          item.basePrice != null &&
          item.effectivePrice != null ? (
            <View className="absolute left-3 top-3 rounded-full bg-coral px-2.5 py-1">
              <Text className="font-sans-bold text-xs text-white">
                -{Math.round((1 - item.effectivePrice / item.basePrice) * 100)}%
              </Text>
            </View>
          ) : null}
          <View className="absolute right-3 top-3">
            <FavoriteHeart
              overlay
              active={isServiceFavorite(item.uuid)}
              onPress={() => toggleService(item.uuid)}
            />
          </View>
        </View>

        <View className="gap-1 p-4">
          <Text className="font-display text-lg text-ink" numberOfLines={1}>
            {item.title}
          </Text>
          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-row items-center gap-1">
              <Text className="shrink font-sans text-sm text-ink/60" numberOfLines={1}>
                {pro.firstname} {pro.lastname}
              </Text>
              <Check verified={!!pro.isVerified} size="sm" />
            </View>
            {pro.city?.name ? (
              <View className="flex-row items-center gap-0.5">
                <MapPin color="#1e1b2e80" size={13} />
                <Text className="font-sans text-xs text-ink/50" numberOfLines={1}>
                  {pro.city.name}
                </Text>
              </View>
            ) : null}
          </View>
          {item.promoActive &&
          item.basePrice != null &&
          item.effectivePrice != null ? (
            <View className="flex-row items-end gap-2">
              <Text className="font-sans text-sm text-ink/45 line-through">
                {formatCordoba(item.basePrice)}
              </Text>
              <Text className="font-display text-xl text-coral">
                {formatCordoba(item.effectivePrice)}
              </Text>
            </View>
          ) : (
            <Text className="font-display text-xl text-ink">
              {formatPrice(item)}
            </Text>
          )}
        </View>
      </Pressable>
    );
  };

  const renderPro = ({ item }: { item: FavPro }) => (
    <Pressable
      onPress={() => router.push(`/client/professional/${item.professionalUuid}`)}
      className="flex-row items-center gap-3 rounded-3xl border border-ink/10 bg-white p-4 active:opacity-90"
    >
      <View className="h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-ink">
        {item.pictureProfile ? (
          <Image source={item.pictureProfile} style={{ width: 48, height: 48 }} />
        ) : (
          <Text className="font-display text-sm text-white">
            {getInitials(item.firstname, item.lastname)}
          </Text>
        )}
      </View>
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-1.5">
          <Text className="shrink font-sans font-bold text-ink" numberOfLines={1}>
            {item.firstname} {item.lastname}
          </Text>
          <Check verified={item.isVerified} size="sm" />
        </View>
        <View className="mt-0.5 flex-row flex-wrap items-center gap-x-2 gap-y-0.5">
          <Text className="font-sans text-xs text-ink/55" numberOfLines={1}>
            {[item.profession, item.cityName].filter(Boolean).join(" · ") ||
              "Profesional"}
          </Text>
          {item.reviewsCount > 0 ? (
            <View className="flex-row items-center gap-0.5">
              <Star color="#ff6a4c" fill="#ff6a4c" size={12} />
              <Text className="font-sans text-xs text-ink/50">
                {item.rating.toFixed(1)} ({item.reviewsCount})
              </Text>
            </View>
          ) : null}
        </View>
      </View>
      <FavoriteHeart
        active={isProfessionalFavorite(item.professionalUuid)}
        onPress={() => toggleProfessional(item.professionalUuid)}
      />
    </Pressable>
  );

  const initialLoading =
    active.loading &&
    (tab === "services" ? services.length === 0 : pros.length === 0) &&
    active.networkStatus !== NetworkStatus.fetchMore &&
    active.networkStatus !== NetworkStatus.refetch;

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      {initialLoading ? (
        <>
          <View className="p-5">{Header}</View>
          <Loader label="Cargando favoritos…" className="flex-1" />
        </>
      ) : tab === "services" ? (
        <FlatList
          data={services}
          keyExtractor={(s) => s.uuid}
          ListHeaderComponent={Header}
          renderItem={renderService}
          onRefresh={() => svcQuery.refetch()}
          refreshing={refreshing}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ padding: 20, gap: 16 }}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            <ListFooter
              loadingMore={loadingMore}
              end={!loadingMore && nextPage == null && services.length > 0}
            />
          }
          ListEmptyComponent={EmptyState}
        />
      ) : (
        <FlatList
          data={pros}
          keyExtractor={(p) => p.uuid}
          ListHeaderComponent={Header}
          renderItem={renderPro}
          onRefresh={() => proQuery.refetch()}
          refreshing={refreshing}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ padding: 20, gap: 12 }}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            <ListFooter
              loadingMore={loadingMore}
              end={!loadingMore && nextPage == null && pros.length > 0}
            />
          }
          ListEmptyComponent={EmptyState}
        />
      )}
    </SafeAreaView>
  );
};

export default FavoritesView;
