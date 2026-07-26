import type { ProGroup, ServiceResult } from "./types";

/** Agrupa una lista de servicios por PROFESIONAL → una entrada por persona. */
export const groupByProfessional = (results: ServiceResult[]): ProGroup[] => {
  const map = new Map<string, ProGroup>();
  for (const s of results) {
    const p = s.professional;
    let g = map.get(p.uuid);
    if (!g) {
      g = {
        uuid: p.uuid,
        firstname: p.firstname,
        lastname: p.lastname,
        pictureProfile: p.pictureProfile ?? null,
        isVerified: !!p.isVerified,
        rating: p.rating ?? null,
        reviewsCount: p.reviewsCount ?? null,
        cityName: p.city?.name ?? null,
        profession: p.workType?.name ?? null,
        servicesCount: 0,
        minPrice: null,
        hasPromo: false,
      };
      map.set(p.uuid, g);
    }
    g.servicesCount += 1;
    if (s.promoActive) g.hasPromo = true;
    if (s.basePrice != null) {
      g.minPrice =
        g.minPrice == null ? s.basePrice : Math.min(g.minPrice, s.basePrice);
    }
  }
  return Array.from(map.values());
};
