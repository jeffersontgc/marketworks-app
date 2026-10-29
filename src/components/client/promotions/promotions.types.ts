/** Tipos de la pestaña Promociones (espejo de `FAVORITE_PROMOTIONS` / `NEARBY_PROMOTIONS`). */

export type PromotionsTab = "nearby" | "favorites";

export interface PromotionItem {
  discountPercent: number;
  distanceKm?: number | null;
  service: {
    uuid: string;
    title: string;
    photo?: string | null;
    basePrice?: number | null;
    effectivePrice?: number | null;
    promoEndAt?: string | null;
    professional: {
      uuid: string;
      firstname: string;
      lastname: string;
      pictureProfile?: string | null;
      isVerified?: boolean | null;
    };
  };
}
