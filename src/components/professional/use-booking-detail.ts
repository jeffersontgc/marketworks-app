import React from "react";
import { useLocalSearchParams } from "expo-router";
import { gql, useQuery, useMutation } from "@apollo/client";
import { BookingStatus } from "@/graphql/enums";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { BOOKING_TIMELINE_STEPS } from "@/utils/data";
import {
  PROFESSIONAL_BOOKING_DETAIL,
  UPDATE_BOOKING_STATUS,
} from "@/utils/querys";

const START_BOOKING_PIN = gql`
  mutation StartBookingWithPin($uuid: String!, $pin: String!) {
    startBookingWithPin(uuid: $uuid, pin: $pin) {
      status
    }
  }
`;

/** Lógica del detalle de reserva: query, timeline, cambios de estado y PIN de inicio. */
export const useBookingDetail = () => {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  const { user } = useAuth();
  const toast = useToast();

  const { data, loading, refetch } = useQuery(PROFESSIONAL_BOOKING_DETAIL, {
    variables: { uuid: uuid ?? "" },
    skip: !uuid,
    fetchPolicy: "cache-and-network",
  });
  const booking = data?.booking;

  const [updateBooking, { loading: updating }] =
    useMutation(UPDATE_BOOKING_STATUS);
  const [startBooking, { loading: starting }] = useMutation(START_BOOKING_PIN);

  const [pinOpen, setPinOpen] = React.useState(false);
  const [pin, setPin] = React.useState("");

  const status: BookingStatus | undefined = booking?.status;
  const isCancelled = status === BookingStatus.Cancelled;
  const currentStep = BOOKING_TIMELINE_STEPS.findIndex((s) => s.status === status);
  const hasCoords = booking?.latitude != null && booking?.longitude != null;
  const mapsQuery = booking
    ? hasCoords
      ? `${booking.latitude},${booking.longitude}`
      : encodeURIComponent(booking.address ?? "")
    : "";

  const changeStatus = async (next: BookingStatus) => {
    if (!booking) return;
    try {
      await updateBooking({
        variables: { input: { uuid: booking.uuid, status: next, actorUuid: user?.uuid } },
      });
      await refetch();
      toast.success(
        next === BookingStatus.Completed
          ? "Trabajo completado"
          : next === BookingStatus.OnTheWay
            ? "En camino al trabajo"
            : next === BookingStatus.Accepted
              ? "Reserva aceptada"
              : next === BookingStatus.Cancelled
                ? "Reserva cancelada"
                : "Reserva actualizada",
      );
    } catch (err: any) {
      toast.error(err.message || "No se pudo actualizar la reserva.");
    }
  };

  const handleStart = async () => {
    if (!booking) return;
    if (pin.trim().length < 4) {
      toast.warning("Pídale el PIN al cliente.");
      return;
    }
    try {
      await startBooking({ variables: { uuid: booking.uuid, pin: pin.trim() } });
      setPinOpen(false);
      setPin("");
      await refetch();
      toast.success("Trabajo iniciado");
    } catch (err: any) {
      toast.error(err.message || "PIN incorrecto. Verifique el PIN con el cliente.");
    }
  };

  return {
    booking,
    loading,
    status,
    isCancelled,
    currentStep,
    hasCoords,
    mapsQuery,
    updating,
    starting,
    pinOpen,
    setPinOpen,
    pin,
    setPin,
    changeStatus,
    handleStart,
  };
};
