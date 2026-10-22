/**
 * Enums espejo del backend (mismos valores que `graphql/generated/schema.ts`
 * de la web). Cuando se agregue codegen (Fase 5) se reemplazan por los tipos
 * generados. Los nombres de miembro (PascalCase) coinciden con el codegen para
 * que el código de las vistas sea idéntico al de la web.
 */

export enum BookingStatus {
  Pending = "PENDING",
  Accepted = "ACCEPTED",
  OnTheWay = "ON_THE_WAY",
  InProgress = "IN_PROGRESS",
  Cancelled = "CANCELLED",
  Completed = "COMPLETED",
}

/** Motivo de cancelación de una reserva (espejo de `BookingCancellationReason`). */
export enum BookingCancellationReason {
  ScheduleConflict = "SCHEDULE_CONFLICT",
  FoundAnotherProfessional = "FOUND_ANOTHER_PROFESSIONAL",
  NoLongerNeeded = "NO_LONGER_NEEDED",
  PriceDisagreement = "PRICE_DISAGREEMENT",
  NoResponse = "NO_RESPONSE",
  Other = "OTHER",
}

/** Orden del listado de reservas (espejo de `BookingSort`). */
export enum BookingSort {
  CreatedDesc = "CREATED_DESC",
  ActiveFirst = "ACTIVE_FIRST",
  ScheduledAsc = "SCHEDULED_ASC",
  ScheduledDesc = "SCHEDULED_DESC",
}

export enum NotificationType {
  Message = "MESSAGE",
  Review = "REVIEW",
  ServiceNew = "SERVICE_NEW",
  Booking = "BOOKING",
  Promo = "PROMO",
  System = "SYSTEM",
}

export enum UserRole {
  Client = "CLIENT",
  Professional = "PROFESSIONAL",
  Admin = "ADMIN",
}

export enum VerificationStatus {
  Unverified = "UNVERIFIED",
  Pending = "PENDING",
  Verified = "VERIFIED",
  Rejected = "REJECTED",
}

export enum MessageType {
  Text = "TEXT",
  Offer = "OFFER",
}

export enum OfferStatus {
  Pending = "PENDING",
  Accepted = "ACCEPTED",
  Rejected = "REJECTED",
  Countered = "COUNTERED",
}
