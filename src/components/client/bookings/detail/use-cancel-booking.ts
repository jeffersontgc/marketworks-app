import React from "react";
import { useMutation } from "@apollo/client";
import { useToast } from "@/context/toast";
import { friendlyError } from "@/lib/errors";
import { BookingStatus, type BookingCancellationReason } from "@/graphql/enums";
import { CLIENT_BOOKING_QUERIES_TO_REFRESH, UPDATE_BOOKING_STATUS } from "@/utils/querys";

/** Cancelación de la reserva por el cliente, con motivo obligatorio y nota opcional. */
export const useCancelBooking = (bookingUuid?: string) => {
  const toast = useToast();
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [reason, setReason] = React.useState<BookingCancellationReason | "">("");
  const [note, setNote] = React.useState<string>("");

  const [updateBooking, { loading: isCancelling }] = useMutation(UPDATE_BOOKING_STATUS, {
    refetchQueries: CLIENT_BOOKING_QUERIES_TO_REFRESH,
    awaitRefetchQueries: true,
  });

  const open = () => {
    setReason("");
    setNote("");
    setIsOpen(true);
  };
  const close = () => setIsOpen(false);

  const confirm = async () => {
    if (!bookingUuid) return;
    if (!reason) {
      toast.warning("Elija el motivo de la cancelación.");
      return;
    }
    try {
      await updateBooking({
        variables: {
          input: {
            uuid: bookingUuid,
            status: BookingStatus.Cancelled,
            cancellationReason: reason,
            cancellationNote: note.trim() || null,
          },
        },
      });
      setIsOpen(false);
      toast.success("Reserva cancelada");
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo cancelar la reserva."));
    }
  };

  return { isOpen, open, close, reason, setReason, note, setNote, isCancelling, confirm };
};

export type CancelBookingApi = ReturnType<typeof useCancelBooking>;
