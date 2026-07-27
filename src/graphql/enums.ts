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

export enum NotificationType {
  Message = "MESSAGE",
  Review = "REVIEW",
  ServiceNew = "SERVICE_NEW",
  Booking = "BOOKING",
  Follow = "FOLLOW",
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
