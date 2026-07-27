import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { useQuery, useMutation, NetworkStatus } from "@apollo/client";
import { ArrowLeft, UserCheck, Users } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { FOLLOWING, UNFOLLOW_PROFESSIONAL } from "@/utils/querys";
import { getInitials } from "@/utils/utils";
import Check from "@/components/ui/check";
import Loader from "@/components/ui/loader";
import ListFooter from "@/components/ui/list-footer";
import Modal from "@/components/ui/modal";
import Button from "@/components/ui/button";

const PAGE_SIZE = 10;

interface FollowingRow {
  uuid: string;
  professionalUuid: string;
  firstname: string;
  lastname: string;
  pictureProfile?: string | null;
  isVerified: boolean;
  profession?: string | null;
  cityName?: string | null;
  followedAt: string;
}

/** Profesionales que el cliente sigue, con scroll infinito y dejar de seguir. */
const FollowingView: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();

  const { data, loading, fetchMore, networkStatus, refetch } = useQuery(
    FOLLOWING,
    {
      variables: { followerUuid: user?.uuid ?? "", page: 1, take: PAGE_SIZE },
      skip: !user?.uuid,
      fetchPolicy: "cache-and-network",
      notifyOnNetworkStatusChange: true,
    },
  );
  const [unfollow] = useMutation(UNFOLLOW_PROFESSIONAL);
  // Quitados optimistamente al dejar de seguir (sin esperar refetch).
  const [removed, setRemoved] = React.useState<Set<string>>(new Set());

  // Al volver a la pantalla, recarga la lista (pudo seguir a alguien nuevo
  // desde explore) y limpia los quitados optimistas (el refetch ya los excluye).
  useFocusEffect(
    React.useCallback(() => {
      if (!user?.uuid) return;
      setRemoved(new Set());
      refetch();
    }, [user?.uuid, refetch]),
  );
  // Confirmación antes de dejar de seguir.
  const [unfollowTarget, setUnfollowTarget] = React.useState<FollowingRow | null>(
    null,
  );

  const rows: FollowingRow[] = (data?.following?.data ?? []).filter(
    (f: FollowingRow) => !removed.has(f.uuid),
  );
  const nextPage: number | null = data?.following?.nextPage ?? null;
  const loadingMore = networkStatus === NetworkStatus.fetchMore;
  const refreshing = networkStatus === NetworkStatus.refetch;

  const loadMore = React.useCallback(() => {
    if (nextPage == null || loadingMore) return;
    void fetchMore({
      variables: { page: nextPage },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) return prev;
        return {
          following: {
            ...fetchMoreResult.following,
            data: [
              ...(prev.following?.data ?? []),
              ...(fetchMoreResult.following?.data ?? []),
            ],
          },
        };
      },
    });
  }, [nextPage, loadingMore, fetchMore]);

  const confirmUnfollow = async () => {
    const f = unfollowTarget;
    if (!f) return;
    setUnfollowTarget(null);
    setRemoved((s) => new Set(s).add(f.uuid));
    try {
      await unfollow({
        variables: {
          followerUuid: user?.uuid ?? "",
          professionalUuid: f.professionalUuid,
        },
      });
    } catch {
      setRemoved((s) => {
        const next = new Set(s);
        next.delete(f.uuid);
        return next;
      });
      toast.error("No se pudo dejar de seguir.");
    }
  };

  const Header = (
    <View className="gap-1 pb-2">
      <Pressable
        onPress={() => router.back()}
        className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
      >
        <ArrowLeft color="#1e1b2e" size={18} />
        <Text className="font-sans text-sm font-bold text-ink">Volver</Text>
      </Pressable>
      <Text className="font-display text-3xl text-ink">Siguiendo</Text>
      <Text className="font-sans text-base text-ink/70">
        Profesionales de los que recibe promociones y novedades.
      </Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      {loading && rows.length === 0 ? (
        <>
          <View className="p-5">{Header}</View>
          <Loader label="Cargando…" className="flex-1" />
        </>
      ) : (
        <FlatList
          data={rows}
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
              end={!loadingMore && nextPage == null && rows.length > 0}
            />
          }
          ListEmptyComponent={
            <View className="mt-10 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-mist">
                <Users color="#1e1b2e66" size={28} />
              </View>
              <Text className="mt-4 font-sans font-bold text-ink">
                Aún no sigue a nadie
              </Text>
              <Text className="mt-1 text-center font-sans text-sm text-ink/60">
                Siga a un profesional desde su perfil para recibir sus
                promociones.
              </Text>
            </View>
          }
          renderItem={({ item: f }) => (
            <Pressable
              onPress={() => router.push(`/client/professional/${f.professionalUuid}`)}
              className="flex-row items-center gap-3 rounded-3xl border border-ink/10 bg-white p-4 active:opacity-90"
            >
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
              <View className="min-w-0 flex-1">
                <View className="flex-row items-center gap-1.5">
                  <Text
                    className="shrink font-sans font-bold text-ink"
                    numberOfLines={1}
                  >
                    {f.firstname} {f.lastname}
                  </Text>
                  <Check verified={f.isVerified} size="sm" />
                </View>
                <Text className="font-sans text-xs text-ink/55" numberOfLines={1}>
                  {[f.profession, f.cityName].filter(Boolean).join(" · ") ||
                    "Profesional"}
                </Text>
              </View>
              <Pressable
                onPress={() => setUnfollowTarget(f)}
                hitSlop={6}
                className="flex-row items-center gap-1.5 rounded-full border border-ink/15 px-3 py-1.5 active:bg-mist"
              >
                <UserCheck color="#1e1b2e" size={14} />
                <Text className="font-sans text-xs font-bold text-ink">
                  Siguiendo
                </Text>
              </Pressable>
            </Pressable>
          )}
        />
      )}

      {/* Confirmación antes de dejar de seguir */}
      <Modal
        open={!!unfollowTarget}
        onClose={() => setUnfollowTarget(null)}
        title="Dejar de seguir"
      >
        <Text className="font-sans text-sm text-ink/70">
          ¿Seguro que quiere dejar de seguir a{" "}
          <Text className="font-bold text-ink">
            {unfollowTarget?.firstname} {unfollowTarget?.lastname}
          </Text>
          ? Dejará de recibir sus promociones y novedades.
        </Text>
        <View className="mt-5 gap-3">
          <Button variant="accent" fullWidth onPress={confirmUnfollow}>
            Sí, dejar de seguir
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onPress={() => setUnfollowTarget(null)}
          >
            Cancelar
          </Button>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default FollowingView;
