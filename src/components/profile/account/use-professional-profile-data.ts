import { useRouter } from "expo-router";
import { useQuery } from "@apollo/client";
import {
  Bell,
  Camera,
  Crown,
  Eye,
  FileText,
  LifeBuoy,
  Map,
  ShieldCheck,
  UserRound,
} from "lucide-react-native";
import { useAuth } from "@/context/auth";
import { useProfessional } from "@/context/professional";
import { VerificationStatus } from "@/graphql/enums";
import {
  ESSENTIAL_DOCUMENT_TYPE,
  PROFESSIONAL_NOTIFICATION_OPTIONS,
  type NotificationSettingKey,
} from "@/utils/data";
import {
  MY_COVERAGES,
  MY_NOTIFICATION_SETTINGS,
  PROFESSIONAL_BOOKING_COUNTS,
  PROFESSIONAL_VIEW_SUMMARY,
} from "@/utils/querys";
import {
  formatLongDate,
  getVerificationBadge,
  pluralize,
  summarizeNotifications,
} from "./profile.helpers";
import type { ProfileChip, ProfileRow, ProfileScreenData } from "./profile.types";

const PROFILE_BASE = "/professional/profile";
const SUBSCRIPTION_HREF = "/professional/subscription";

interface CoverageZone {
  uuid: string;
  allCoverage: boolean;
  label?: string | null;
}

/** "Cobertura total", "2 zonas · Managua centro" o "Sin definir". */
const describeCoverage = (zones: CoverageZone[]): string => {
  if (zones.some((zone) => zone.allCoverage)) return "Cobertura total";
  if (zones.length === 0) return "Sin definir";
  const firstLabel = zones.find((zone) => zone.label)?.label;
  return [pluralize(zones.length, "zona", "zonas"), firstLabel].filter(Boolean).join(" · ");
};

/** Datos del perfil del profesional para `ProfileScreen`. */
export const useProfessionalProfileData = (): ProfileScreenData => {
  const router = useRouter();
  const { user } = useAuth();
  const { hasActiveSubscription, userDocs } = useProfessional();
  const professionalUuid = user?.uuid ?? "";

  const { data: countsData } = useQuery<{ myBookingCounts: { completed: number } }>(
    PROFESSIONAL_BOOKING_COUNTS,
    { fetchPolicy: "cache-and-network" },
  );
  const { data: viewsData } = useQuery<{ professionalViewSummary: { profileViewsCount: number } }>(
    PROFESSIONAL_VIEW_SUMMARY,
    { variables: { professionalUuid }, skip: !professionalUuid, fetchPolicy: "cache-and-network" },
  );
  const { data: coveragesData } = useQuery<{ myCoverages: CoverageZone[] }>(MY_COVERAGES, {
    fetchPolicy: "cache-and-network",
  });
  const { data: settingsData } = useQuery<{
    myNotificationSettings: Partial<Record<NotificationSettingKey, boolean | null>> | null;
  }>(MY_NOTIFICATION_SETTINGS, { fetchPolicy: "cache-and-network" });

  const goTo = (path: string) => () => router.push(path as never);
  const coverages = coveragesData?.myCoverages ?? [];
  const hasEssentialDocument = userDocs.some((doc) => doc.documentType === ESSENTIAL_DOCUMENT_TYPE);
  const verification = getVerificationBadge(user?.verificationStatus);
  const reviewsCount = user?.reviewsCount ?? 0;
  const profileViews = viewsData?.professionalViewSummary.profileViewsCount ?? 0;
  const subscription = user?.subscription;

  const chips: ProfileChip[] = [
    ...(hasActiveSubscription ? [{ key: "pro", label: "Pro", icon: Crown, tone: "pro" as const }] : []),
    { key: "verification", label: verification.label, icon: ShieldCheck, tone: verification.tone },
  ];

  const documentsDetail =
    userDocs.length === 0
      ? "Ninguno subido"
      : `${pluralize(userDocs.length, "subido", "subidos")}${hasEssentialDocument ? "" : " · falta el documento de identidad"}`;

  const viewsRow: ProfileRow = hasActiveSubscription
    ? {
        key: "viewers",
        icon: Eye,
        title: "Visitas a su perfil",
        detail: `${pluralize(profileViews, "visita", "visitas")} en total`,
        badge: { label: "Pro", tone: "pro", icon: Crown },
        onPress: goTo("/professional/viewers"),
      }
    : {
        key: "viewers",
        icon: Eye,
        title: "Visitas a su perfil",
        detail: "Vea quién visita su perfil con el plan Pro",
        badge: { label: "Pro", tone: "pro", icon: Crown },
        onPress: goTo(SUBSCRIPTION_HREF),
      };

  const planRow: ProfileRow =
    hasActiveSubscription && subscription?.currentPeriodEnd
      ? {
          key: "plan",
          icon: Crown,
          title: "Plan Pro",
          detail: `${subscription.cancelAtPeriodEnd ? "Termina el" : "Se renueva el"} ${formatLongDate(subscription.currentPeriodEnd)}`,
          badge: { label: subscription.cancelAtPeriodEnd ? "Por terminar" : "Activo", tone: subscription.cancelAtPeriodEnd ? "warn" : "ok" },
          onPress: goTo(SUBSCRIPTION_HREF),
        }
      : {
          key: "plan",
          icon: Crown,
          title: "Hágase Pro",
          detail: "Aparezca primero, vea quién lo visitó y más",
          onPress: goTo(SUBSCRIPTION_HREF),
        };

  return {
    subtitle: "Su cuenta y su negocio.",
    identity: {
      firstname: user?.firstname,
      lastname: user?.lastname,
      pictureProfile: user?.pictureProfile,
      isVerified: user?.verificationStatus === VerificationStatus.Verified,
      contactLine: [user?.workType?.name, user?.city?.name].filter(Boolean).join(" · "),
    },
    chips,
    stats: [
      reviewsCount > 0
        ? { key: "rating", value: (user?.rating ?? 0).toFixed(1), label: pluralize(reviewsCount, "reseña", "reseñas"), isRating: true }
        : { key: "rating", value: "Nuevo", label: "Sin reseñas aún" },
      { key: "completed", value: String(countsData?.myBookingCounts.completed ?? 0), label: "Trabajos hechos" },
      { key: "views", value: String(profileViews), label: "Visitas al perfil" },
    ],
    completionTitle: "Complete su perfil profesional",
    completionSteps: [
      { key: "photo", icon: Camera, label: "Agregue una foto", isDone: !!user?.pictureProfile, onPress: goTo(`${PROFILE_BASE}/info`) },
      {
        key: "document",
        icon: FileText,
        label: "Suba su documento de identidad",
        isDone: hasEssentialDocument,
        onPress: goTo(`${PROFILE_BASE}/documents`),
      },
      {
        key: "coverage",
        icon: Map,
        label: "Defina su zona de cobertura",
        isDone: coverages.length > 0,
        onPress: goTo(`${PROFILE_BASE}/coverage`),
      },
      {
        key: "verification",
        icon: ShieldCheck,
        label: "Pida la verificación de su cuenta",
        isDone: user?.verificationStatus === VerificationStatus.Pending || user?.verificationStatus === VerificationStatus.Verified,
        onPress: goTo(`${PROFILE_BASE}/verification`),
      },
    ],
    groups: [
      {
        key: "account",
        title: "Cuenta",
        rows: [
          {
            key: "info",
            icon: UserRound,
            title: "Mis datos",
            detail: "Nombre, oficio, idiomas y descripción",
            onPress: goTo(`${PROFILE_BASE}/info`),
          },
          {
            key: "notifications",
            icon: Bell,
            title: "Notificaciones",
            detail: summarizeNotifications(PROFESSIONAL_NOTIFICATION_OPTIONS, settingsData?.myNotificationSettings),
            onPress: goTo(`${PROFILE_BASE}/notification-settings`),
          },
        ],
      },
      {
        key: "business",
        title: "Mi negocio",
        rows: [
          { key: "coverage", icon: Map, title: "Cobertura", detail: describeCoverage(coverages), onPress: goTo(`${PROFILE_BASE}/coverage`) },
          { key: "documents", icon: FileText, title: "Documentos", detail: documentsDetail, onPress: goTo(`${PROFILE_BASE}/documents`) },
          {
            key: "verification",
            icon: ShieldCheck,
            title: "Verificación",
            badge: verification,
            onPress: goTo(`${PROFILE_BASE}/verification`),
          },
          viewsRow,
        ],
      },
      { key: "plan", title: "Plan", rows: [planRow] },
      {
        key: "help",
        title: "Ayuda",
        rows: [
          {
            key: "support",
            icon: LifeBuoy,
            title: "Soporte",
            detail: "Preguntas frecuentes y chat con el equipo",
            onPress: goTo(`${PROFILE_BASE}/support`),
          },
        ],
      },
    ],
    onEditProfile: goTo(`${PROFILE_BASE}/info`),
  };
};
