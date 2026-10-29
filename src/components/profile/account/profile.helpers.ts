import type { NotificationOption, NotificationSettingKey } from "@/utils/data";
import { VerificationStatus } from "@/graphql/enums";
import type { ProfileTone } from "./profile.types";

/** "oct 2026" (para "Cliente desde…"). */
export const formatMemberSince = (iso?: string | null): string | null =>
  iso
    ? new Date(iso).toLocaleDateString("es-NI", { month: "short", year: "numeric" }).replace(".", "")
    : null;

/** "1 guardada" / "3 guardadas". */
export const pluralize = (count: number, singular: string, plural: string): string =>
  `${count} ${count === 1 ? singular : plural}`;

/**
 * Resumen de los avisos activos: "Mensajes y Promociones activadas".
 * Sin fila de preferencias todo está activado (así lo trata el backend).
 */
export const summarizeNotifications = (
  options: NotificationOption[],
  settings?: Partial<Record<NotificationSettingKey, boolean | null>> | null,
): string => {
  const enabledLabels = options
    .filter((option) => settings?.[option.key] !== false)
    .map((option) => option.label);
  if (enabledLabels.length === 0) return "Todas desactivadas";
  if (enabledLabels.length === options.length) return "Todas activadas";
  const list =
    enabledLabels.length === 1
      ? enabledLabels[0]
      : `${enabledLabels.slice(0, -1).join(", ")} y ${enabledLabels[enabledLabels.length - 1]}`;
  return `${list} ${enabledLabels.length === 1 ? "activada" : "activadas"}`;
};

/** Estado de verificación del profesional como chip/insignia. */
export const getVerificationBadge = (
  status?: string | null,
): { label: string; tone: ProfileTone } => {
  switch (status) {
    case VerificationStatus.Verified:
      return { label: "Verificado", tone: "ok" };
    case VerificationStatus.Pending:
      return { label: "En revisión", tone: "warn" };
    case VerificationStatus.Rejected:
      return { label: "Rechazada", tone: "danger" };
    default:
      return { label: "Sin verificar", tone: "neutral" };
  }
};

/** "Se renueva el 15 nov 2026". */
export const formatLongDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("es-NI", { day: "numeric", month: "short", year: "numeric" }).replace(".", "");
