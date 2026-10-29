/**
 * Piezas del perfil compartido (cliente y profesional). Cada rol arma estos
 * datos en su hook y `ProfileScreen` los pinta igual. Ver `design/perfil-propuesta.html`.
 */
import type { LucideIcon } from "lucide-react-native";

export type ProfileTone = "neutral" | "pro" | "ok" | "warn" | "danger";

export interface ProfileChip {
  key: string;
  label: string;
  icon: LucideIcon;
  tone: ProfileTone;
}

export interface ProfileStat {
  key: string;
  value: string;
  label: string;
  /** Estrella antes del número (calificación). */
  isRating?: boolean;
}

export interface ProfileBadge {
  label: string;
  tone: ProfileTone;
  icon?: LucideIcon;
}

export interface ProfileRow {
  key: string;
  icon: LucideIcon;
  title: string;
  detail?: string | null;
  badge?: ProfileBadge;
  onPress: () => void;
}

export interface ProfileGroup {
  key: string;
  title: string;
  rows: ProfileRow[];
}

export interface CompletionStep {
  key: string;
  icon: LucideIcon;
  label: string;
  isDone: boolean;
  onPress: () => void;
}

export interface ProfileScreenData {
  subtitle: string;
  identity: {
    firstname?: string | null;
    lastname?: string | null;
    pictureProfile?: string | null;
    isVerified?: boolean;
    /** "8888-1234 · correo" o "Electricista · Managua". */
    contactLine: string;
  };
  chips: ProfileChip[];
  stats: ProfileStat[];
  completionTitle: string;
  completionSteps: CompletionStep[];
  groups: ProfileGroup[];
  onEditProfile: () => void;
}
