import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useQuery, NetworkStatus } from "@apollo/client";
import { Tag } from "lucide-react-native";
import { View, Text } from "@/tw";
import { PROMO_SERVICES } from "@/utils/querys";
import Loader from "@/components/ui/loader";
import ListFooter from "@/components/ui/list-footer";
import AppHeader from "@/components/layout/app-header";
import PromoCard from "@/components/client/explore/promo-card";
import type { PopularService } from "@/components/client/explore/types";

const PAGE_SIZE = 10;

/** Tab "Promociones": servicios con descuento vigente (Pro primero), 10 por página. */
const PromotionsView: React.FC = () => {
  const router = useRouter();
  const { data, loading, fetchMore, networkStatus, refetch } = useQuery(
    PROMO_SERVICES,
    {
      variables: { page: 1, take: PAGE_SIZE },
      fetchPolicy: "cache-and-network",
      notifyOnNetworkStatusChange: true,
    },
  );

  const services: PopularService[] = data?.promoServices?.data ?? [];
  const nextPage: number | null = data?.promoServices?.nextPage ?? null;
  const loadingMore = networkStatus === NetworkStatus.fetchMore;
  const goService = (uuid: string) => router.push(`/client/explore/${uuid}`);

  const loadMore = React.useCallback(() => {
    if (nextPage == null || loadingMore) return;
    void fetchMore({
      variables: { page: nextPage },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) return prev;
        return {
          promoServices: {
            ...fetchMoreResult.promoServices,
            data: [
              ...(prev.promoServices?.data ?? []),
              ...(fetchMoreResult.promoServices?.data ?? []),
            ],
          },
        };
      },
    });
  }, [nextPage, loadingMore, fetchMore]);

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <AppHeader basePath="/client" />
      {loading && services.length === 0 ? (
        <Loader label="Cargando promociones…" className="flex-1" />
      ) : (
        <FlatList
          data={services}
          keyExtractor={(s) => s.uuid}
          renderItem={({ item }) => (
            <PromoCard service={item} onPress={goService} />
          )}
          onRefresh={() => refetch()}
          refreshing={networkStatus === NetworkStatus.refetch}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ padding: 20, gap: 16 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View className="pb-1">
              <Text className="font-display text-3xl text-ink">Promociones</Text>
              <Text className="mt-1 font-sans text-base text-ink/70">
                Servicios con descuento por tiempo limitado.
              </Text>
            </View>
          }
          ListFooterComponent={
            <ListFooter
              loadingMore={loadingMore}
              end={!loadingMore && nextPage == null && services.length > 0}
            />
          }
          ListEmptyComponent={
            <View className="mt-10 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-mist">
                <Tag color="#1e1b2e66" size={28} />
              </View>
              <Text className="mt-4 font-sans font-bold text-ink">
                Sin promociones activas
              </Text>
              <Text className="mt-1 text-center font-sans text-sm text-ink/60">
                Vuelva pronto: los profesionales publican descuentos por tiempo
                limitado.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

export default PromotionsView;
