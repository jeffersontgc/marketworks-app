import React from "react";
import { useQuery } from "@apollo/client";
import { DEFAULT_NEARBY_RADIUS_KM } from "@/utils/data";
import { FAVORITE_PROMOTIONS, NEARBY_PROMOTIONS } from "@/utils/querys";
import { useExploreOrigin } from "@/components/client/explore/nearby/use-explore-origin";
import type { PromotionItem, PromotionsTab } from "./promotions.types";

const EMPTY_PROMOTIONS: PromotionItem[] = [];

/**
 * Promociones del cliente: las cercanas (mismo punto que Explorar: GPS →
 * dirección → ciudad) y las de sus favoritos, con la pestaña activa.
 */
export const usePromotions = () => {
  const location = useExploreOrigin();
  const [activeTab, setActiveTab] = React.useState<PromotionsTab>("nearby");
  const variables = {
    latitude: location.origin.latitude,
    longitude: location.origin.longitude,
  };

  const nearbyQuery = useQuery<{ nearbyPromotions: PromotionItem[] }>(NEARBY_PROMOTIONS, {
    variables: { ...variables, radiusKm: DEFAULT_NEARBY_RADIUS_KM },
    skip: location.isLocating,
    fetchPolicy: "cache-and-network",
  });
  const favoritesQuery = useQuery<{ favoritePromotions: PromotionItem[] }>(FAVORITE_PROMOTIONS, {
    variables,
    skip: location.isLocating,
    fetchPolicy: "cache-and-network",
  });

  const nearby = nearbyQuery.data?.nearbyPromotions ?? EMPTY_PROMOTIONS;
  const favorites = favoritesQuery.data?.favoritePromotions ?? EMPTY_PROMOTIONS;
  const activeQuery = activeTab === "nearby" ? nearbyQuery : favoritesQuery;
  const promotions = activeTab === "nearby" ? nearby : favorites;

  const { refetch: refetchNearby } = nearbyQuery;
  const { refetch: refetchFavorites } = favoritesQuery;
  const refresh = React.useCallback(
    () => Promise.all([refetchNearby(), refetchFavorites()]),
    [refetchNearby, refetchFavorites],
  );

  return {
    location,
    activeTab,
    setActiveTab,
    promotions,
    counts: { nearby: nearby.length, favorites: favorites.length },
    isLoading: (activeQuery.loading || location.isLocating) && promotions.length === 0,
    isRefreshing: activeQuery.loading && promotions.length > 0,
    error: promotions.length === 0 ? activeQuery.error : undefined,
    refresh,
  };
};
