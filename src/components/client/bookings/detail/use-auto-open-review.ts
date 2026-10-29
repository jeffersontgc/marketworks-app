import React from "react";
import { useLocalSearchParams } from "expo-router";
import { BookingStatus } from "@/graphql/enums";

/** Parámetro de ruta con el que la lista pide abrir la calificación al entrar. */
export const OPEN_REVIEW_PARAM = "review";

interface ReviewableBooking {
  uuid: string;
  status: BookingStatus;
  review?: unknown | null;
}

/**
 * Si se entró con `?review=1` (chip "Calificar" de la lista), abre la ventana
 * de calificación en cuanto la reserva carga. Una sola vez, y solo si de
 * verdad se puede calificar (completada y sin reseña).
 */
export const useAutoOpenReview = (booking: ReviewableBooking | null, openReview: () => void) => {
  const params = useLocalSearchParams<{ [OPEN_REVIEW_PARAM]?: string }>();
  const hasOpenedRef = React.useRef<boolean>(false);
  const shouldOpen = params[OPEN_REVIEW_PARAM] === "1";
  const isReviewable = booking?.status === BookingStatus.Completed && !booking.review;

  React.useEffect(() => {
    if (!shouldOpen || !isReviewable || hasOpenedRef.current) return;
    hasOpenedRef.current = true;
    openReview();
  }, [shouldOpen, isReviewable, openReview]);
};
