import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useQuery, NetworkStatus } from "@apollo/client";
import { ArrowLeft, Eye } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { useAuth } from "@/context/auth";
import { VIEWERS } from "@/utils/querys";
import { getInitials, shortDate } from "@/utils/utils";
import Loader from "@/components/ui/loader";
import ListFooter from "@/components/ui/list-footer";
import type { ViewerRow } from "@/components/professional/analytics/use-analytics";

const PAGE_SIZE = 10;

/**
 * Pantalla dedicada "Quién te vio" con scroll infinito (10/página). Por defecto
 * lista los espectadores del PERFIL del profesional autenticado; si llega
 * `serviceUuid` por params, lista los de ese servicio.
 */
const ViewersView: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { serviceUuid, title } = useLocalSearchParams<{
    serviceUuid?: string;
    title?: string;
  }>();

  const { data, loading, fetchMore, networkStatus, refetch } = useQuery(VIEWERS, {
    variables: {
      professionalUuid: serviceUuid ? null : user?.uuid ?? "",
      serviceUuid: serviceUuid ?? null,
      page: 1,
      take: PAGE_SIZE,
    },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });

  const viewers: ViewerRow[] = data?.viewers?.data ?? [];
  const nextPage: number | null = data?.viewers?.nextPage ?? null;
  const loadingMore = networkStatus === NetworkStatus.fetchMore;
  const refreshing = networkStatus === NetworkStatus.refetch;

  const loadMore = React.useCallback(() => {
    if (nextPage == null || loadingMore) return;
    void fetchMore({
      variables: { page: nextPage },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) return prev;
        return {
          viewers: {
            ...fetchMoreResult.viewers,
            data: [
              ...(prev.viewers?.data ?? []),
              ...(fetchMoreResult.viewers?.data ?? []),
            ],
          },
        };
      },
    });
  }, [nextPage, loadingMore, fetchMore]);

  const Header = (
    <View className="gap-1 pb-2">
      <Pressable
        onPress={() => router.back()}
        className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
      >
        <ArrowLeft color="#1e1b2e" size={18} />
        <Text className="font-sans text-sm font-bold text-ink">Volver</Text>
      </Pressable>
      <Text className="font-display text-3xl text-ink">Quién te vio</Text>
      <Text className="font-sans text-base text-ink/70">
        {serviceUuid
          ? title
            ? `Servicio: ${title}`
            : "Clientes que vieron este servicio"
          : "Clientes que vieron tu perfil"}
      </Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      {loading && viewers.length === 0 ? (
        <>
          <View className="p-5">{Header}</View>
          <Loader label="Cargando…" className="flex-1" />
        </>
      ) : (
        <FlatList
          data={viewers}
          keyExtractor={(v) => v.uuid}
          ListHeaderComponent={Header}
          onRefresh={() => refetch()}
          refreshing={refreshing}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ padding: 20, gap: 12 }}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            <ListFooter
              loadingMore={loadingMore}
              end={!loadingMore && nextPage == null && viewers.length > 0}
            />
          }
          ListEmptyComponent={
            <View className="mt-10 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-mist">
                <Eye color="#1e1b2e66" size={28} />
              </View>
              <Text className="mt-4 font-sans font-bold text-ink">
                Aún nadie te vio
              </Text>
              <Text className="mt-1 text-center font-sans text-sm text-ink/60">
                Cuando alguien vea tu perfil aparecerá aquí.
              </Text>
            </View>
          }
          renderItem={({ item: v }) => (
            <View className="flex-row items-center gap-3 rounded-3xl border border-ink/10 bg-white p-4">
              <View className="h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-ink">
                {v.viewerPictureProfile ? (
                  <Image
                    source={v.viewerPictureProfile}
                    style={{ width: 48, height: 48 }}
                  />
                ) : (
                  <Text className="font-display text-sm text-white">
                    {getInitials(v.viewerFirstname, v.viewerLastname)}
                  </Text>
                )}
              </View>
              <View className="flex-1">
                <Text
                  className="font-sans font-bold text-ink"
                  numberOfLines={1}
                >
                  {v.viewerFirstname} {v.viewerLastname}
                </Text>
                <Text className="font-sans text-xs text-ink/55">
                  {v.viewerCityName ? `${v.viewerCityName} · ` : ""}
                  {shortDate(v.updatedAt)}
                </Text>
              </View>
              {v.viewCount > 1 ? (
                <View className="rounded-full bg-mist px-2.5 py-1">
                  <Text className="font-sans text-xs text-ink/60">
                    {v.viewCount}×
                  </Text>
                </View>
              ) : null}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

export default ViewersView;
