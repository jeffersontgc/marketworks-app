/** Tipos del módulo "Detalle de servicio" (espejo de `SERVICE_DETAIL` / `SERVICE_REVIEWS`). */

import type { AttrValue, ServiceScheduleRow } from "@/utils/utils";

export type ServiceDetailTab = "info" | "reviews";

/** Qué parte de la fecha de contacto se está eligiendo. */
export type ContactPickerMode = "date" | "time";

export interface ServiceDetailProfessional {
  uuid: string;
  firstname: string;
  lastname: string;
  pictureProfile?: string | null;
  isVerified?: boolean | null;
  rating?: number | null;
  reviewsCount?: number | null;
  description?: string | null;
  isBilingual?: boolean | null;
  handlesEmergencies?: boolean | null;
  languages?: string[] | null;
  city?: { name: string } | null;
  municipality?: { name: string } | null;
}

export interface ServiceCoverageItem {
  uuid: string;
  label?: string | null;
  allCoverage: boolean;
}

export interface ServiceDetail {
  uuid: string;
  title: string;
  description?: string | null;
  photo?: string | null;
  priceType: string;
  basePrice?: number | null;
  currency: string;
  promoActive?: boolean | null;
  effectivePrice?: number | null;
  professional: ServiceDetailProfessional;
  work?: { uuid: string; name: string } | null;
  coverages?: ServiceCoverageItem[] | null;
  schedules?: ServiceScheduleRow[] | null;
  attributeValues?: AttrValue[] | null;
}

export interface ServiceReview {
  uuid: string;
  rating: number;
  comment?: string | null;
  replyText?: string | null;
  createdAt: string;
  client: { firstname: string; lastname: string; pictureProfile?: string | null };
  booking?: { service?: { title: string } | null } | null;
}

export interface SavedAddress {
  uuid: string;
  label?: string | null;
  reference?: string | null;
  isDefault?: boolean | null;
}

/** Datos resumidos que se muestran como badges en la cabecera del profesional. */
export interface ServiceHighlights {
  yearsOfExperience: number | null;
  isHomeService: boolean;
  hasWarranty: boolean;
  handlesEmergencies: boolean;
  languages: string[];
}
