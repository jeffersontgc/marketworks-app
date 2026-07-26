import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useQuery, NetworkStatus } from "@apollo/client";
import { ArrowLeft, Users } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { useAuth } from "@/context/auth";
import { FOLLOWERS } from "@/utils/querys";
import { getInitials, shortDate } from "@/utils/utils";
import Loader from "@/components/ui/loader";
import ListFooter from "@/components/ui/list-footer";

const PAGE_SIZE = 10;

interface FollowerRow {
  uuid: string;
  firstname: string;
  lastname: string;
  pictureProfile?: string | null;
  cityName?: string | null;
  followedAt: string;
}

/** Pantalla dedicada "Tus seguidores" con scroll infinito (10/página). */
const FollowersView: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();

  const { data, loading, fetchMore, networkStatus, refetch } = useQuery(
    FOLLOWERS,
    {
      variables: { professionalUuid: user?.uuid ?? "", page: 1, take: PAGE_SIZE },
      skip: !user?.uuid,
      fetchPolicy: "cache-and-network",
      notifyOnNetworkStatusChange: true,
    },
  );

  const followers: FollowerRow[] = data?.followers?.data ?? [];
  const total: number = data?.followers?.total ?? 0;
  const nextPage: number | null = data?.followers?.nextPage ?? null;
  const loadingMore = networkStatus === NetworkStatus.fetchMore;
  const refreshing = networkStatus === NetworkStatus.refetch;

  const loadMore = React.useCallback(() => {
    if (nextPage == null || loadingMore) return;
    void fetchMore({
      variables: { page: nextPage },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) return prev;
        return {
          followers: {
            ...fetchMoreResult.followers,
            data: [
              ...(prev.followers?.data ?? []),
              ...(fetchMoreResult.followers?.data ?? []),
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
      <Text className="font-display text-3xl text-ink">Tus seguidores</Text>
      <Text className="font-sans text-base text-ink/70">
        {total} {total === 1 ? "cliente lo sigue" : "clientes lo siguen"}.
      </Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      {loading && followers.length === 0 ? (
        <>
          <View className="p-5">{Header}</View>
          <Loader label="Cargando…" className="flex-1" />
        </>
      ) : (
        <FlatList
          data={followers}
          keyExtractor={(f) => f.uuid}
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
              end={!loadingMore && nextPage == null && followers.length > 0}
            />
          }
          ListEmptyComponent={
            <View className="mt-10 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-mist">
                <Users color="#1e1b2e66" size={28} />
              </View>
              <Text className="mt-4 font-sans font-bold text-ink">
                Aún no tiene seguidores
              </Text>
              <Text className="mt-1 text-center font-sans text-sm text-ink/60">
                Cuando un cliente lo siga aparecerá aquí y recibirá sus
                promociones.
              </Text>
            </View>
          }
          renderItem={({ item: f }) => (
            <View className="flex-row items-center gap-3 rounded-3xl border border-ink/10 bg-white p-4">
              <View className="h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-ink">
                {f.pictureProfile ? (
                  <Image
                    source={f.pictureProfile}
                    style={{ width: 48, height: 48 }}
                  />
                ) : (
                  <Text className="font-display text-sm text-white">
                    {getInitials(f.firstname, f.lastname)}
                  </Text>
                )}
              </View>
              <View className="flex-1">
                <Text className="font-sans font-bold text-ink" numberOfLines={1}>
                  {f.firstname} {f.lastname}
                </Text>
                <Text className="font-sans text-xs text-ink/55">
                  {f.cityName ? `${f.cityName} · ` : ""}
                  Desde {shortDate(f.followedAt)}
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

export default FollowersView;
