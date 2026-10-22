import React from "react";
import { useMutation } from "@apollo/client";
import { useToast } from "@/context/toast";
import { friendlyError } from "@/lib/errors";
import { CLIENT_BOOKING_QUERIES_TO_REFRESH, CREATE_REVIEW } from "@/utils/querys";

/** Reseña del cliente a una reserva completada (cliente y profesional los pone el backend). */
export const useReviewBooking = (bookingUuid?: string) => {
  const toast = useToast();
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  // Sin estrellas preseleccionadas: que la calificación sea una elección real.
  const [rating, setRating] = React.useState<number>(0);
  const [comment, setComment] = React.useState<string>("");

  const [createReview, { loading: isSubmitting }] = useMutation(CREATE_REVIEW, {
    refetchQueries: CLIENT_BOOKING_QUERIES_TO_REFRESH,
    awaitRefetchQueries: true,
  });

  const open = () => {
    setRating(0);
    setComment("");
    setIsOpen(true);
  };
  const close = () => setIsOpen(false);

  const submit = async () => {
    if (!bookingUuid) return;
    if (rating === 0) {
      toast.warning("Elija de 1 a 5 estrellas.");
      return;
    }
    try {
      await createReview({
        variables: {
          input: { bookingUuid, rating, comment: comment.trim() || null },
        },
      });
      setIsOpen(false);
      toast.success("Reseña enviada");
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo enviar la reseña."));
    }
  };

  return { isOpen, open, close, rating, setRating, comment, setComment, isSubmitting, submit };
};

export type ReviewBookingApi = ReturnType<typeof useReviewBooking>;
