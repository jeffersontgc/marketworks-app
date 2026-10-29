import { timeLabel } from "@/utils/utils";
import type { PromotionItem } from "./promotions.types";

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDayMs = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/**
 * Cuándo termina la promo: "Termina hoy, 18:00" (urgente), "Termina mañana" o
 * "Termina en 5 días". Null si no tiene fecha de fin.
 */
export const getPromoEndsLabel = (
  promoEndAt?: string | null,
  now: Date = new Date(),
): { text: string; isUrgent: boolean } | null => {
  if (!promoEndAt) return null;
  const daysLeft = Math.round((startOfDayMs(new Date(promoEndAt)) - startOfDayMs(now)) / DAY_MS);
  if (daysLeft <= 0) return { text: `Termina hoy, ${timeLabel(promoEndAt)}`, isUrgent: true };
  if (daysLeft === 1) return { text: "Termina mañana", isUrgent: false };
  return { text: `Termina en ${daysLeft} días`, isUrgent: false };
};

/** La de mayor descuento va destacada arriba; el resto, en tarjetas. */
export const splitBestPromotion = (
  promotions: PromotionItem[],
): { best: PromotionItem | null; rest: PromotionItem[] } => {
  if (promotions.length === 0) return { best: null, rest: [] };
  const best = promotions.reduce((current, candidate) =>
    candidate.discountPercent > current.discountPercent ? candidate : current,
  );
  return { best, rest: promotions.filter((promotion) => promotion !== best) };
};
