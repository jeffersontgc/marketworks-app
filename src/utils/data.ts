/**
 * Data estática de la app (opciones de selects, catálogos fijos, etc.).
 */

import type { LucideIcon } from "lucide-react-native";
import {
  CalendarPlus,
  Check,
  MapPin,
  Play,
  Infinity as InfinityIcon,
  Sparkles,
  TrendingUp,
  Headphones,
  MessageSquare,
  Star,
  CalendarCheck,
  Bell,
  Eye,
  Users,
  Tag,
  Clock3,
  BadgeCheck,
  Siren,
  Send,
  Navigation,
  Wrench,
  Flag,
} from "lucide-react-native";
import {
  BookingCancellationReason,
  BookingStatus,
  NotificationType,
} from "@/graphql/enums";
import type { NearbyFilterKey } from "@/components/client/explore/nearby/nearby.types";

export interface SelectOption {
  value: string;
  label: string;
}

/** Motivos para reportar a un usuario (clave = enum ReportReason del backend). */
export const REPORT_REASONS: SelectOption[] = [
  { value: "SCAM", label: "Estafa o fraude" },
  { value: "NO_SHOW", label: "No se presentó" },
  { value: "BAD_BEHAVIOR", label: "Mal comportamiento" },
  { value: "POOR_WORK", label: "Trabajo deficiente" },
  { value: "OTHER", label: "Otro" },
];

/** Idiomas disponibles para el perfil del profesional. */
export const LANGUAGES: SelectOption[] = [
  { value: "Español", label: "Español" },
  { value: "Inglés", label: "Inglés" },
  { value: "Miskito", label: "Miskito" },
  { value: "Mayangna (Sumo)", label: "Mayangna (Sumo)" },
  { value: "Rama", label: "Rama" },
  { value: "Creole (Kriol)", label: "Creole (Kriol)" },
  { value: "Garífuna", label: "Garífuna" },
  { value: "Portugués", label: "Portugués" },
  { value: "Francés", label: "Francés" },
  { value: "Mandarín", label: "Mandarín" },
];

/** Tipos de precio para un servicio del profesional. */
export const SERVICE_PRICE_TYPES: SelectOption[] = [
  { value: "Precio fijo", label: "Precio fijo" },
  { value: "Por hora", label: "Por hora" },
  { value: "A convenir", label: "A convenir" },
];

/** Valor de `priceType` que no requiere precio base. */
export const NEGOTIABLE_PRICE = "A convenir";

/**
 * Claves de atributos que ya se resumen como badges en el detalle del servicio,
 * por lo que se excluyen del desglose de "Especialidad y detalles".
 */
export const SUMMARIZED_ATTRIBUTE_KEYS = new Set<string>([
  "experiencia_anios",
  "a_domicilio",
  "garantia",
  "emergencias",
]);

/** Días de la semana (clave = enum DayOfWeek del backend). */
export const WEEK_DAYS: SelectOption[] = [
  { value: "MONDAY", label: "Lunes" },
  { value: "TUESDAY", label: "Martes" },
  { value: "WEDNESDAY", label: "Miércoles" },
  { value: "THURSDAY", label: "Jueves" },
  { value: "FRIDAY", label: "Viernes" },
  { value: "SATURDAY", label: "Sábado" },
  { value: "SUNDAY", label: "Domingo" },
];

/**
 * Opciones de hora en incrementos de 30 min, en formato 12h (AM/PM).
 * `value` se guarda en 24h "HH:mm"; `label` se muestra en 12h.
 */
export const TIME_OPTIONS: SelectOption[] = Array.from(
  { length: 48 },
  (_, i) => {
    const h24 = Math.floor(i / 2);
    const min = i % 2 === 0 ? "00" : "30";
    const value = `${String(h24).padStart(2, "0")}:${min}`;
    const period = h24 < 12 ? "AM" : "PM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return { value, label: `${h12}:${min} ${period}` };
  },
);

/** Formatea una hora "HH:mm" (24h) a 12h con AM/PM. Devuelve "" si es inválida. */
export const formatTime12h = (hhmm?: string | null): string => {
  if (!hhmm) return "";
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h)) return "";
  const period = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr ?? "00"} ${period}`;
};

/** Horario por defecto al crear un servicio (Lun-Vie 8:00 AM – 5:00 PM). */
export interface DaySchedule {
  dayOfWeek: string;
  enabled: boolean;
  startTime: string;
  endTime: string;
}

export const DEFAULT_SCHEDULE: DaySchedule[] = WEEK_DAYS.map((d) => ({
  dayOfWeek: d.value,
  enabled: d.value !== "SATURDAY" && d.value !== "SUNDAY",
  startTime: "08:00",
  endTime: "17:00",
}));

/** Tipos de documento que un profesional puede subir para verificarse. */
export const DOCUMENT_TYPES: SelectOption[] = [
  { value: "Documento de identidad", label: "Documento de identidad" },
  { value: "Antecedentes penales", label: "Antecedentes penales" },
  { value: "Certificación / título", label: "Certificación / título" },
  { value: "Certificación de salud", label: "Certificación de salud" },
  { value: "Currículum (CV)", label: "Currículum (CV)" },
  { value: "Otro", label: "Otro" },
];

/** Meses abreviados (para etiquetas de gráficas de tendencia). */
export const MONTHS_SHORT = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

/** Filtros de la lista de reservas del profesional. */
export const BOOKING_STATUS_FILTERS: {
  value: BookingStatus | "ALL";
  label: string;
}[] = [
  { value: "ALL", label: "Todas" },
  { value: BookingStatus.Pending, label: "Pendientes" },
  { value: BookingStatus.Accepted, label: "Aceptadas" },
  { value: BookingStatus.OnTheWay, label: "En camino" },
  { value: BookingStatus.InProgress, label: "En progreso" },
  { value: BookingStatus.Completed, label: "Completadas" },
  { value: BookingStatus.Cancelled, label: "Canceladas" },
];

/** Pasos del timeline de una reserva (estado → etiqueta + ícono). */
export interface BookingStep {
  status: BookingStatus;
  label: string;
  icon: LucideIcon;
}

export const BOOKING_TIMELINE_STEPS: BookingStep[] = [
  { status: BookingStatus.Pending, label: "Solicitada", icon: CalendarPlus },
  { status: BookingStatus.Accepted, label: "Aceptada", icon: Check },
  { status: BookingStatus.OnTheWay, label: "En camino", icon: MapPin },
  { status: BookingStatus.InProgress, label: "En progreso", icon: Play },
  { status: BookingStatus.Completed, label: "Completada", icon: Check },
];

/**
 * Historia de la reserva en el detalle del cliente (propuesta C de
 * `design/detalle-reserva-propuestas.html`). Íconos y textos propios del detalle.
 */
export const BOOKING_HISTORY_STEPS: BookingStep[] = [
  { status: BookingStatus.Pending, label: "Solicitada", icon: Send },
  { status: BookingStatus.Accepted, label: "Aceptada", icon: Check },
  { status: BookingStatus.OnTheWay, label: "En camino", icon: Navigation },
  { status: BookingStatus.InProgress, label: "En curso", icon: Wrench },
  { status: BookingStatus.Completed, label: "Completada", icon: Flag },
];

// ─── Reservas del cliente ───────────────────────────────────────────────────
/** Estados de una reserva que se consideran "activos" (en curso). */
export const ACTIVE_BOOKING_STATUSES = new Set<BookingStatus>([
  BookingStatus.Pending,
  BookingStatus.Accepted,
  BookingStatus.OnTheWay,
  BookingStatus.InProgress,
]);

/** Estados en los que el PIN de inicio está disponible para el cliente. */
export const PIN_BOOKING_STATUSES = new Set<BookingStatus>([
  BookingStatus.Accepted,
  BookingStatus.OnTheWay,
]);

/** Estados en los que el cliente todavía puede cancelar la reserva. */
export const CANCELABLE_BOOKING_STATUSES = new Set<BookingStatus>([
  BookingStatus.Pending,
  BookingStatus.Accepted,
  BookingStatus.OnTheWay,
]);

/** Estados en los que tiene sentido coordinar (mostrar contacto directo). */
export const CONTACTABLE_BOOKING_STATUSES = new Set<BookingStatus>([
  BookingStatus.Accepted,
  BookingStatus.OnTheWay,
  BookingStatus.InProgress,
]);

/** Estados en los que el cliente puede volver a contratar el mismo servicio. */
export const REBOOKABLE_BOOKING_STATUSES = new Set<BookingStatus>([
  BookingStatus.Completed,
  BookingStatus.Cancelled,
]);

/** Filtros de la lista de reservas del cliente. */
export type ClientBookingFilter = "all" | "active" | "completed" | "cancelled";

/**
 * Filtros de "Mis reservas": cada uno se traduce a estados que filtra el
 * backend (`null` = todos) y a la clave de `myBookingCounts`.
 */
export const CLIENT_BOOKING_FILTERS: {
  key: ClientBookingFilter;
  label: string;
  statuses: BookingStatus[] | null;
}[] = [
  { key: "all", label: "Todas", statuses: null },
  { key: "active", label: "Activas", statuses: [...ACTIVE_BOOKING_STATUSES] },
  { key: "completed", label: "Completadas", statuses: [BookingStatus.Completed] },
  { key: "cancelled", label: "Canceladas", statuses: [BookingStatus.Cancelled] },
];

/** Motivos de cancelación que elige el cliente (los ve el profesional). */
export const CANCELLATION_REASONS: SelectOption[] = [
  { value: BookingCancellationReason.ScheduleConflict, label: "No puedo en esa fecha" },
  {
    value: BookingCancellationReason.FoundAnotherProfessional,
    label: "Encontré otro profesional",
  },
  { value: BookingCancellationReason.NoLongerNeeded, label: "Ya no necesito el servicio" },
  {
    value: BookingCancellationReason.PriceDisagreement,
    label: "No llegamos a un acuerdo de precio",
  },
  { value: BookingCancellationReason.NoResponse, label: "El profesional no respondió" },
  { value: BookingCancellationReason.Other, label: "Otro motivo" },
];

/** Texto del motivo en 3ª persona para mostrárselo a quien NO canceló. */
export const CANCELLATION_REASON_LABELS: Record<BookingCancellationReason, string> = {
  [BookingCancellationReason.ScheduleConflict]: "No puede en esa fecha",
  [BookingCancellationReason.FoundAnotherProfessional]: "Encontró otro profesional",
  [BookingCancellationReason.NoLongerNeeded]: "Ya no necesita el servicio",
  [BookingCancellationReason.PriceDisagreement]: "No hubo acuerdo en el precio",
  [BookingCancellationReason.NoResponse]: "No hubo respuesta",
  [BookingCancellationReason.Other]: "Otro motivo",
};

/** Duración por defecto del evento que se agrega al calendario del teléfono. */
export const CALENDAR_EVENT_DURATION_MINUTES = 60;

/** Ícono por tipo de notificación (actividad reciente del cliente). */
export const NOTIFICATION_ICONS: Record<NotificationType, LucideIcon> = {
  [NotificationType.Message]: MessageSquare,
  [NotificationType.Review]: Star,
  [NotificationType.ServiceNew]: Sparkles,
  [NotificationType.Booking]: CalendarCheck,
  [NotificationType.Promo]: Tag,
  [NotificationType.System]: Bell,
};

/** Ícono por defecto de una notificación sin tipo reconocido. */
export const NOTIFICATION_FALLBACK_ICON: LucideIcon = Bell;

/** Sub-navegación del perfil del profesional (Información / Cobertura / …). */
export type ProfileTabKey =
  | "info"
  | "coverage"
  | "documents"
  | "verification";

export const PROFILE_TABS: {
  key: ProfileTabKey;
  label: string;
  route: string;
}[] = [
  { key: "info", label: "Información", route: "/professional/profile" },
  { key: "coverage", label: "Cobertura", route: "/professional/profile/coverage" },
  { key: "documents", label: "Documentos", route: "/professional/profile/documents" },
  {
    key: "verification",
    label: "Verificación",
    route: "/professional/profile/verification",
  },
];

// ─── Suscripción (plan Pro) ─────────────────────────────────────────────────
export const PRO_HIGHLIGHTS: { icon: LucideIcon; title: string; desc: string }[] = [
  {
    icon: InfinityIcon,
    title: "Cobertura ilimitada",
    desc: "Defina todas las zonas que quiera, incluida cobertura nacional.",
  },
  {
    icon: Sparkles,
    title: "Aparece primero",
    desc: "Posicionamiento destacado en búsquedas y en la sección de promociones.",
  },
  {
    icon: Eye,
    title: "Quién te vio",
    desc: "Vea quién visitó su perfil y cada uno de sus servicios.",
  },
  {
    icon: Users,
    title: "Señales de demanda",
    desc: "Vea cuántos clientes guardaron sus servicios en favoritos.",
  },
  {
    icon: TrendingUp,
    title: "Estadísticas completas",
    desc: "Ingresos, conversión, reputación, calificaciones y clientes que repiten.",
  },
  {
    icon: Headphones,
    title: "Soporte prioritario",
    desc: "Le atendemos antes que al resto.",
  },
];

export type PlanCellValue = string | boolean;

export const PLAN_COMPARISON: { feature: string; free: PlanCellValue; pro: PlanCellValue }[] = [
  { feature: "Zonas de cobertura", free: "1 zona", pro: "Ilimitadas + nacional" },
  { feature: "Posicionamiento en búsquedas", free: "Normal", pro: "Destacado" },
  { feature: "Promociones destacadas", free: "Normal", pro: "Aparecen primero" },
  { feature: "Vistas de perfil y servicios", free: "Solo conteos", pro: "Quién lo vio" },
  { feature: "Guardados en favoritos", free: false, pro: true },
  { feature: "Estadísticas de su negocio", free: false, pro: true },
  { feature: "Soporte", free: "Estándar", pro: "Prioritario" },
  { feature: "Comisión por trabajo", free: "0%", pro: "0%" },
  { feature: "Perfil verificado", free: true, pro: true },
];

export const SUBSCRIPTION_STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Activa",
  TRIALING: "En periodo de prueba",
  PAST_DUE: "Pago pendiente",
  UNPAID: "Sin pagar",
  CANCELED: "Cancelada",
  INCOMPLETE: "Incompleta",
  INCOMPLETE_EXPIRED: "Expirada",
};

// ─── Soporte al cliente ──────────────────────────────────────────────────────

/** Categorías del ticket de soporte (valor = enum del backend). */
export const SUPPORT_CATEGORIES: { value: string; label: string }[] = [
  { value: "PAYMENTS", label: "Pagos y suscripción" },
  { value: "ACCOUNT", label: "Mi cuenta" },
  { value: "BOOKINGS", label: "Reservas y servicios" },
  { value: "VERIFICATION", label: "Verificación" },
  { value: "OTHER", label: "Otro" },
];

/** Etiqueta y color de cada estado de ticket de soporte. */
export const SUPPORT_STATUS: Record<string, { label: string; className: string }> = {
  OPEN: { label: "Abierto", className: "bg-coral/15 text-ink" },
  IN_PROGRESS: { label: "En atención", className: "bg-ink text-white" },
  RESOLVED: { label: "Resuelto", className: "bg-coral text-white" },
  CLOSED: { label: "Cerrado", className: "bg-mist text-ink/60" },
};

// ─── Chat ───────────────────────────────────────────────────────────────────
/** Emojis del panel del chat, agrupados (panel propio: sin dependencias nativas). */
export const CHAT_EMOJI_GROUPS: { label: string; emojis: string[] }[] = [
  {
    label: "Frecuentes",
    emojis: ["👍", "🙏", "😊", "😂", "❤️", "👌", "🤝", "✅", "👏", "🙌", "😉", "🔥"],
  },
  {
    label: "Caras",
    emojis: ["😀", "😁", "😅", "🙂", "😍", "🤔", "😎", "😮", "😢", "😴", "😬", "🥳"],
  },
  {
    label: "Trabajo",
    emojis: ["🛠️", "🔧", "🔨", "🧰", "🪛", "🧹", "🚗", "📍", "🏠", "⏰", "📅", "💵"],
  },
];

/** Tras cuánto tiempo sin teclear se avisa "dejó de escribir" (ms). */
export const CHAT_TYPING_IDLE_MS = 3000;
/** Cada cuánto, como máximo, se reenvía "escribiendo" mientras se teclea (ms). */
export const CHAT_TYPING_THROTTLE_MS = 2000;
/** Espera máxima del ack del servidor al enviar un mensaje (ms). */
export const CHAT_SEND_TIMEOUT_MS = 10000;
/** Mensajes por página del historial (la primera y cada "ver anteriores"). */
export const CHAT_MESSAGES_PAGE_SIZE = 30;
/** Agrupa la recarga de la lista de chats ante una ráfaga de mensajes (ms). */
export const CONVERSATIONS_REFRESH_DEBOUNCE_MS = 800;

// ─── Explorar: mapa "cerca de usted" ────────────────────────────────────────

/**
 * Mapa base vectorial "Bright" de OpenFreeMap (gratis, sin API key ni límite
 * de vistas). La app le aplica `MAP_PALETTE` encima (ver `utils/map-style.ts`).
 */
export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/bright";

/** Paleta tipo Google Maps sobre Bright: los pines de profesionales resaltan. */
export const MAP_PALETTE = {
  land: "#f8f4f0",
  majorRoad: "#ffe082",
  majorRoadCasing: "#e2b85c",
  minorRoad: "#ffffff",
  water: "#a5bfdd",
  park: "#c8e6c9",
};

/**
 * Capas de Bright que se ocultan: puntos de interés, aeropuertos, escudos de
 * carreteras y flechas de sentido (compiten con los pines). Se compara por prefijo.
 */
export const MAP_HIDDEN_LAYER_PREFIXES = [
  "poi_",
  "airport",
  "road_oneway",
  "highway-shield",
  "road_shield",
];

/** Crédito obligatorio de OpenFreeMap / OpenMapTiles / OpenStreetMap: visible y enlazado. */
export const MAP_ATTRIBUTION_LABEL = "OpenFreeMap © OpenMapTiles © OpenStreetMap";
export const OSM_COPYRIGHT_URL = "https://www.openstreetmap.org/copyright";

/** Punto por defecto cuando no hay GPS, dirección ni ciudad conocida. */
export const DEFAULT_MAP_CENTER = { latitude: 12.1149, longitude: -86.2362, label: "Managua" };

/** Cabecera de cada departamento / región: respaldo de "cerca de usted" sin GPS ni dirección. */
export const NICARAGUA_CITY_CENTERS: Record<string, { latitude: number; longitude: number }> = {
  Boaco: { latitude: 12.4722, longitude: -85.6586 },
  Carazo: { latitude: 11.8486, longitude: -86.1997 },
  Chinandega: { latitude: 12.6294, longitude: -87.1311 },
  Chontales: { latitude: 12.1056, longitude: -85.3653 },
  Estelí: { latitude: 13.0919, longitude: -86.3539 },
  Granada: { latitude: 11.9344, longitude: -85.956 },
  Jinotega: { latitude: 13.091, longitude: -85.9999 },
  León: { latitude: 12.4344, longitude: -86.8783 },
  Madriz: { latitude: 13.4806, longitude: -86.5831 },
  Managua: { latitude: 12.1149, longitude: -86.2362 },
  Masaya: { latitude: 11.9744, longitude: -86.0942 },
  Matagalpa: { latitude: 12.9256, longitude: -85.9175 },
  "Nueva Segovia": { latitude: 13.6317, longitude: -86.4756 },
  RACCN: { latitude: 14.0333, longitude: -83.3833 },
  RACCS: { latitude: 12.0137, longitude: -83.7634 },
  "Río San Juan": { latitude: 11.1236, longitude: -84.7783 },
  Rivas: { latitude: 11.4372, longitude: -85.8264 },
};

/** Colores de las capas del mapa (las capas nativas no leen las clases de Tailwind). */
export const NEARBY_MAP_COLORS = {
  radiusFill: "rgba(47,107,255,0.06)",
  radiusLine: "rgba(47,107,255,0.45)",
};

/** Deslizador del radio de búsqueda (km). */
export const NEARBY_RADIUS_MIN_KM = 1;
export const NEARBY_RADIUS_MAX_KM = 15;
export const DEFAULT_NEARBY_RADIUS_KM = 10;
/** Calificación mínima del filtro "Mejor calificados". */
export const NEARBY_TOP_RATED_MIN = 4.5;
/** Hoja inferior de Explorar: alto plegada (px); desplegada llega bajo el buscador. */
export const NEARBY_SHEET_COLLAPSED_HEIGHT = 330;
/** Fondo de los avatares sin foto (cada profesional conserva siempre el mismo). */
export const NEARBY_AVATAR_TINTS = [
  "#1e1b2e",
  "#3b3260",
  "#5a3d6b",
  "#7a3b4f",
  "#2f4858",
  "#4a3f2e",
  "#2e4a3f",
  "#603b2a",
];
/** Portadas de la vista Lista (sin foto del servicio, un degradado de la marca). */
export const NEARBY_COVER_GRADIENTS: [string, string][] = [
  ["#ff6a4c", "#e0492a"],
  ["#1e1b2e", "#3b3260"],
  ["#2f4858", "#1e1b2e"],
  ["#7a3b4f", "#ff6a4c"],
  ["#3b3260", "#ff6a4c"],
  ["#2e4a3f", "#2f4858"],
];

/** Filtros activos al abrir Explorar (la propuesta B arranca con "Disponible hoy"). */
export const NEARBY_DEFAULT_FILTERS: NearbyFilterKey[] = ["availableToday"];

export const NEARBY_FILTER_OPTIONS: { key: NearbyFilterKey; label: string; icon: LucideIcon }[] = [
  { key: "availableToday", label: "Disponible hoy", icon: Clock3 },
  { key: "verifiedOnly", label: "Verificados", icon: BadgeCheck },
  { key: "handlesEmergencies", label: "Emergencias", icon: Siren },
  { key: "topRated", label: `${NEARBY_TOP_RATED_MIN}★ o más`, icon: Star },
];

// ─── Notificaciones: opciones por rol (pantalla de ajustes y resumen del perfil) ──

export type NotificationSettingKey = "allowMessages" | "allowReviews" | "allowServices" | "allowPromos";

export interface NotificationOption {
  key: NotificationSettingKey;
  icon: LucideIcon;
  label: string;
  desc: string;
}

export const CLIENT_NOTIFICATION_OPTIONS: NotificationOption[] = [
  { key: "allowMessages", icon: MessageSquare, label: "Mensajes", desc: "Cuando un profesional le escribe." },
  { key: "allowPromos", icon: Tag, label: "Promociones", desc: "Descuentos de los profesionales que sigue." },
  {
    key: "allowServices",
    icon: Sparkles,
    label: "Servicios nuevos",
    desc: "Cuando un profesional que sigue publica un servicio.",
  },
];

export const PROFESSIONAL_NOTIFICATION_OPTIONS: NotificationOption[] = [
  { key: "allowMessages", icon: MessageSquare, label: "Mensajes", desc: "Cuando un cliente le escribe." },
  { key: "allowReviews", icon: Star, label: "Reseñas", desc: "Cuando recibe una reseña nueva." },
];

/** Documento mínimo para "Complete su perfil profesional" (los demás suman pero no bloquean). */
export const ESSENTIAL_DOCUMENT_TYPE = "Documento de identidad";
