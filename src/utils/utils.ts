/**
 * Funciones utilitarias compartidas de la app.
 */

import { NotificationType } from "@/graphql/enums";
import {
  NEGOTIABLE_PRICE,
  WEEK_DAYS,
  DEFAULT_SCHEDULE,
  type DaySchedule,
} from "@/utils/data";

/** Campos mínimos de un servicio necesarios para formatear su precio. */
export interface PriceInfo {
  priceType: string;
  basePrice?: number | null;
  currency: string;
}

/**
 * Formatea el precio de un servicio:
 * - "A convenir" o sin precio base → "A convenir".
 * - Si es por hora → "C$X/hora".
 * - Otros → "C$X" (o "{MONEDA} X" para monedas distintas a NIO).
 */
export const formatPrice = (s: PriceInfo): string => {
  if (s.priceType === NEGOTIABLE_PRICE || s.basePrice == null) {
    return NEGOTIABLE_PRICE;
  }
  const symbol = s.currency === "NIO" ? "C$" : `${s.currency} `;
  const amount = `${symbol}${s.basePrice.toLocaleString("es-NI")}`;
  return s.priceType === "Por hora" ? `${amount}/hora` : amount;
};

/** Monto en córdobas redondeado, ej. `C$1,200`. */
export const formatCordoba = (n: number): string =>
  `C$${Math.round(n).toLocaleString("es-NI")}`;

/**
 * Precio de una reserva: el monto acordado, o "A convenir" si todavía no hay
 * (nulo o 0 — las reservas viejas sin precio base se guardaban en 0).
 */
export const formatBookingPrice = (totalPrice?: number | null): string =>
  totalPrice != null && totalPrice > 0 ? formatCordoba(totalPrice) : NEGOTIABLE_PRICE;

/** Porcentaje de descuento redondeado entre el precio base y el efectivo (0 si no aplica). */
export const getDiscountPercent = (
  basePrice?: number | null,
  effectivePrice?: number | null,
): number => {
  if (basePrice == null || effectivePrice == null || basePrice <= 0) return 0;
  return Math.round((1 - effectivePrice / basePrice) * 100);
};


/** Iniciales en mayúscula a partir de nombre y apellido. */
export const getInitials = (f?: string | null, l?: string | null): string =>
  `${f?.[0] ?? ""}${l?.[0] ?? ""}`.toUpperCase();

/** Fecha relativa corta: "Hoy" / "Mañana" / día de la semana. */
export const dayLabel = (iso: string): string => {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  if (sameDay(d, today)) return "Hoy";
  if (sameDay(d, tomorrow)) return "Mañana";
  return d.toLocaleDateString("es-NI", { weekday: "long" });
};

/** Fecha con día y mes, ej. `5 de julio`. */
/** Fecha larga con año: "5 de julio de 2026". */
export const longDate = (value?: string | null): string =>
  value
    ? new Date(value).toLocaleDateString("es-NI", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

export const fullDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("es-NI", { day: "numeric", month: "long" });

/** Hora en formato corto, ej. `14:30`. */
export const timeLabel = (iso: string): string =>
  new Date(iso).toLocaleTimeString("es-NI", {
    hour: "2-digit",
    minute: "2-digit",
  });

/** Mes abreviado sin punto, ej. `jul`. */
export const monthShort = (iso: string): string =>
  new Date(iso).toLocaleDateString("es-NI", { month: "short" }).replace(".", "");

/** Día del mes como texto, ej. `5`. */
export const dayNum = (iso: string): string => String(new Date(iso).getDate());

/** Fecha corta con día y mes abreviado, ej. `5 jul`. */
export const shortDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("es-NI", { day: "numeric", month: "short" });

/** Fecha con día de la semana largo, ej. `martes, 5 de julio`. */
export const weekdayLongDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("es-NI", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

/** Fecha con día de la semana abreviado, ej. `mar, 5 jul`. */
export const weekdayShortDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("es-NI", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

/** Fecha con día, mes abreviado y año, ej. `5 jul 2026`. */
export const dayMonthYear = (iso: string): string =>
  new Date(iso).toLocaleDateString("es-NI", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** Fecha y hora cortas, ej. `5 jul, 14:30`. */
export const shortDateTime = (iso: string): string =>
  new Date(iso).toLocaleString("es-NI", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

/** Tiempo relativo compacto: "ahora" / "hace 5 min" / "hace 2 h" / fecha. */
export const relativeTime = (iso: string): string => {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "ahora";
  if (mins < 60) return `hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs} h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `hace ${days} d`;
  return shortDate(iso);
};

/** Ruta destino (cliente) al tocar una notificación según su tipo. */
export const clientNotifHref = (
  type: NotificationType,
  redirectUuid?: string | null,
): string => {
  switch (type) {
    case NotificationType.Message:
      return redirectUuid
        ? `/client/messages/${redirectUuid}`
        : "/client/messages";
    case NotificationType.ServiceNew:
      return "/client/explore";
    case NotificationType.Booking:
    case NotificationType.Review:
      return redirectUuid
        ? `/client/bookings/${redirectUuid}`
        : "/client/bookings";
    default:
      return "/client/notifications";
  }
};

/** Fecha y hora completas, ej. `martes, 5 de julio, 14:30`. */
export const fullDateTime = (iso: string): string =>
  new Date(iso).toLocaleString("es-NI", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });

/** Enlace de WhatsApp normalizando el número (agrega 505 si son 8 dígitos). */
export const whatsappLink = (phone: string): string => {
  const d = phone.replace(/\D/g, "");
  return `https://wa.me/${d.length === 8 ? `505${d}` : d}`;
};

/** Valor de un atributo de servicio (especialidad del oficio). */
export interface AttrValue {
  attributeKey: string;
  optionValues?: string[] | null;
  valueText?: string | null;
  valueNumber?: number | null;
  valueBool?: boolean | null;
  attribute?: { label: string; type: string; unit?: string | null } | null;
}

/** Representa el valor de un atributo como texto legible (o null si vacío). */
export const renderAttrValue = (v: AttrValue): string | null => {
  if (v.optionValues && v.optionValues.length) return v.optionValues.join(" · ");
  if (v.valueBool != null) return v.valueBool ? "Sí" : "No";
  if (v.valueNumber != null)
    return v.attribute?.unit
      ? `${v.valueNumber} ${v.attribute.unit}`
      : String(v.valueNumber);
  if (v.valueText) return v.valueText;
  return null;
};

/** Fila de horario guardada en un servicio. */
export interface ServiceScheduleRow {
  dayOfWeek: string;
  enabled: boolean;
  startTime?: string | null;
  endTime?: string | null;
}

/**
 * Construye el horario para el editor: los 7 días de la semana, usando lo
 * guardado en el servicio o el horario por defecto como respaldo.
 */
export const buildScheduleFromService = (
  schedules?: ServiceScheduleRow[] | null,
): DaySchedule[] =>
  WEEK_DAYS.map((day) => {
    const saved = schedules?.find((r) => r.dayOfWeek === day.value);
    const fallback = DEFAULT_SCHEDULE.find((d) => d.dayOfWeek === day.value)!;
    return {
      dayOfWeek: day.value,
      enabled: saved?.enabled ?? false,
      startTime: saved?.startTime || fallback.startTime,
      endTime: saved?.endTime || fallback.endTime,
    };
  });

const KM_PER_DEGREE_LATITUDE = 111.32;
const CIRCLE_POLYGON_STEPS = 64;

/** Grados de longitud por km a esa latitud (los meridianos se juntan hacia los polos). */
export const getLongitudeDegreesPerKm = (latitude: number): number =>
  1 / (KM_PER_DEGREE_LATITUDE * Math.max(Math.cos((latitude * Math.PI) / 180), 0.01));

/** Círculo geográfico (radio en km) como polígono GeoJSON, para pintarlo en un mapa. */
export const buildCirclePolygon = (
  longitude: number,
  latitude: number,
  radiusKm: number,
): GeoJSON.Feature<GeoJSON.Polygon> => {
  const latitudeRadius = radiusKm / KM_PER_DEGREE_LATITUDE;
  const longitudeRadius = radiusKm * getLongitudeDegreesPerKm(latitude);
  const ring = Array.from({ length: CIRCLE_POLYGON_STEPS + 1 }, (_, step) => {
    const angle = (step / CIRCLE_POLYGON_STEPS) * 2 * Math.PI;
    return [longitude + longitudeRadius * Math.cos(angle), latitude + latitudeRadius * Math.sin(angle)];
  });
  return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } };
};
