/** Tipos compartidos del módulo "Explorar profesionales". */

export interface AttrOption {
  value: string;
  label: string;
}

export interface WorkAttr {
  key: string;
  label: string;
  type: string;
  unit?: string | null;
  isFilterable: boolean;
  sortOrder: number;
  options?: AttrOption[] | null;
}

export interface ServiceResult {
  uuid: string;
  title: string;
  description: string;
  photo?: string | null;
  priceType: string;
  basePrice?: number | null;
  currency: string;
  promoActive?: boolean | null;
  isActive?: boolean | null;
  professional: {
    uuid: string;
    firstname: string;
    lastname: string;
    pictureProfile?: string | null;
    isVerified?: boolean | null;
    rating?: number | null;
    reviewsCount?: number | null;
    city?: { name: string } | null;
    workType?: { uuid: string; name: string } | null;
  };
  work?: { uuid: string; name: string } | null;
}

/** Profesional agrupado a partir de sus servicios que matchean. */
export interface ProGroup {
  uuid: string;
  firstname: string;
  lastname: string;
  pictureProfile?: string | null;
  isVerified: boolean;
  rating?: number | null;
  reviewsCount?: number | null;
  cityName?: string | null;
  profession: string | null;
  servicesCount: number;
  minPrice: number | null;
  hasPromo: boolean;
}

/** Servicio popular (más reservas) para la sección "Populares". */
export interface PopularService {
  uuid: string;
  title: string;
  photo?: string | null;
  basePrice?: number | null;
  promoActive?: boolean | null;
  effectivePrice?: number | null;
  professional: {
    uuid: string;
    firstname: string;
    lastname: string;
    pictureProfile?: string | null;
    isVerified?: boolean | null;
    rating?: number | null;
    reviewsCount?: number | null;
    city?: { name: string } | null;
    workType?: { uuid: string; name: string } | null;
  };
  work?: { uuid: string; name: string } | null;
}

export interface FilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

export interface SelectOption {
  value: string;
  label: string;
}
