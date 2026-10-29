/**
 * Tipos mínimos para auth y sesión (espejo del backend). Se reemplazarán por
 * los tipos generados con codegen en la Fase 5. Mantener nombres iguales a la
 * web para que el código de las vistas sea idéntico.
 */
import { VerificationStatus } from "./enums";

export interface Role {
  uuid: string;
  value: string; // "CLIENT" | "PROFESSIONAL" | "ADMIN"
  name: string;
  status: boolean;
}

export interface Subscription {
  uuid: string;
  status: string;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean | null;
}

export interface User {
  uuid: string;
  firstname: string;
  lastname: string;
  email: string;
  phone?: string | null;
  description?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  pictureProfile?: string | null;
  isVerified?: boolean | null;
  verificationStatus?: VerificationStatus | string | null;
  unreadNotifications?: number | null;
  unreadMessages?: number | null;
  rating?: number | null;
  reviewsCount?: number | null;
  createdAt?: string | null;
  handlesEmergencies?: boolean | null;
  isBilingual?: boolean | null;
  languages?: string[] | null;
  role?: Role | null;
  workType?: { uuid: string; name: string } | null;
  city?: { uuid: string; name: string } | null;
  municipality?: { uuid: string; name: string } | null;
  subscription?: Subscription | null;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface RegisterInput {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  phone?: string;
  location?: LatLng | null;
  workTypeUuid?: string | null;
  languages?: string[];
  isBilingual?: boolean;
  handlesEmergencies?: boolean;
  cityUuid?: string;
  municipalityUuid?: string;
}

export interface AuthPayload {
  accessToken: string;
  user: User;
}
