import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { View, Text } from "@/tw";
import Loader from "@/components/ui/loader";
import ErrorState from "@/components/ui/error-state";
import { friendlyError } from "@/lib/errors";
import OriginPill from "@/components/client/explore/nearby/origin-pill";
import OriginPicker from "@/components/client/explore/nearby/origin-picker";
import { usePromotions } from "@/components/client/promotions/use-promotions";
import { splitBestPromotion } from "@/components/client/promotions/promotions.helpers";
import PromotionsTabs from "@/components/client/promotions/promotions-tabs";
import BestPromotionCard from "@/components/client/promotions/best-promotion-card";
import PromotionCard from "@/components/client/promotions/promotion-card";
import PromotionsEmptyState from "@/components/client/promotions/promotions-empty-state";
import type { PromotionItem } from "@/components/client/promotions/promotions.types";

const extractPromotionKey = (promotion: PromotionItem) => promotion.service.uuid;

/**
 * Tab "Promociones" (propuesta B de `design/promociones-propuestas.html`):
 * pestañas "Cerca de usted" / "Mis favoritos", la mejor oferta arriba y el
 * resto en tarjetas con el % sobre la foto.
 */
const PromotionsView: React.FC = () => {
  const router = useRouter();
  const promotions = usePromotions();
  const [isPickerOpen, setIsPickerOpen] = React.useState<boolean>(false);
  const { best, rest } = splitBestPromotion(promotions.promotions);
  const isFavoritesTab = promotions.activeTab === "favorites";

  const openService = React.useCallback(
    (serviceUuid: string) => router.push(`/client/explore/${serviceUuid}`),
    [router],
  );
  const handleUseCurrentLocation = async () => {
    await promotions.location.locateWithGps();
    setIsPickerOpen(false);
  };

  const listEmpty = () => {
    if (promotions.isLoading) return <Loader label="Buscando promociones…" />;
    if (promotions.error) {
      return (
        <ErrorState
          compact
          message={friendlyError(promotions.error, "No se pudieron cargar las promociones.")}
          onRetry={() => void promotions.refresh()}
        />
      );
    }
    if (best) return null;
    return (
      <PromotionsEmptyState tab={promotions.activeTab} onExplore={() => router.push("/client/explore")} />
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <FlatList
        data={rest}
        keyExtractor={extractPromotionKey}
        renderItem={({ item }) => (
          <PromotionCard promotion={item} isFavorite={isFavoritesTab} onOpen={openService} />
        )}
        ListHeaderComponent={
          <View className="gap-3.5 pb-1">
            <View>
              <View className="flex-row items-center justify-between gap-2.5">
                <Text className="font-display text-[28px] text-ink">Promociones</Text>
                <OriginPill
                  origin={promotions.location.origin}
                  isLocating={promotions.location.isLocating}
                  onPress={() => setIsPickerOpen(true)}
                />
              </View>
              <Text className="font-sans text-sm text-ink/60">Descuentos por tiempo limitado.</Text>
            </View>
            <PromotionsTabs
              activeTab={promotions.activeTab}
              counts={promotions.counts}
              onChange={promotions.setActiveTab}
            />
            {best ? <BestPromotionCard promotion={best} tab={promotions.activeTab} onOpen={openService} /> : null}
          </View>
        }
        ListEmptyComponent={listEmpty()}
        onRefresh={() => void promotions.refresh()}
        refreshing={promotions.isRefreshing}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: 24, gap: 10 }}
        showsVerticalScrollIndicator={false}
      />

      <OriginPicker
        open={isPickerOpen}
        origin={promotions.location.origin}
        addresses={promotions.location.addresses}
        isLocating={promotions.location.isLocating}
        onClose={() => setIsPickerOpen(false)}
        onUseCurrentLocation={() => void handleUseCurrentLocation()}
        onChooseAddress={promotions.location.chooseAddress}
      />
    </SafeAreaView>
  );
};

export default PromotionsView;
