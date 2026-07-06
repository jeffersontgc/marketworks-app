import React from "react";
import { Alert } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { BookingStatus } from "@/graphql/enums";
import {
  CLIENT_BOOKING_DETAIL,
  UPDATE_BOOKING_STATUS,
  CREATE_REVIEW,
  CREATE_USER_REPORT,
} from "@/utils/querys";

/**
 * Lógica del detalle de reserva del cliente: query, mutaciones (cancelar,
 * reseñar, reportar) y el estado de los modales. Regla de dominio: el cliente
 * NO ve la dirección/mapa del trabajo (solo el profesional la ve).
 */
export const useClientBookingDetail = () => {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  const { user } = useAuth();

  const { data, loading, refetch } = useQuery(CLIENT_BOOKING_DETAIL, {
    variables: { uuid: uuid ?? "" },
    skip: !uuid,
    fetchPolicy: "cache-and-network",
  });
  const booking = data?.booking;

  const [updateBooking, { loading: cancelling }] =
    useMutation(UPDATE_BOOKING_STATUS);
  const [createReview, { loading: reviewing }] = useMutation(CREATE_REVIEW);
  const [createReport, { loading: reporting }] =
    useMutation(CREATE_USER_REPORT);

  const [cancelOpen, setCancelOpen] = React.useState(false);
  const [reviewOpen, setReviewOpen] = React.useState(false);
  const [reportOpen, setReportOpen] = React.useState(false);
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [reportReason, setReportReason] = React.useState("");
  const [reportDesc, setReportDesc] = React.useState("");

  const pro = booking?.professional;

  const handleCancel = async () => {
    try {
      await updateBooking({
        variables: {
          input: { uuid: booking.uuid, status: BookingStatus.Cancelled },
        },
      });
      await refetch();
      setCancelOpen(false);
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo cancelar.");
    }
  };

  const handleReview = async () => {
    try {
      await createReview({
        variables: {
          input: {
            bookingUuid: booking.uuid,
            clientUuid: user?.uuid,
            professionalUuid: pro?.uuid,
            rating,
            comment: comment.trim() || null,
          },
        },
      });
      await refetch();
      setReviewOpen(false);
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo enviar la reseña.");
    }
  };

  const handleReport = async () => {
    if (!reportReason) {
      Alert.alert("Elija un motivo");
      return;
    }
    try {
      await createReport({
        variables: {
          input: {
            reporterUuid: user?.uuid,
            reportedUuid: pro?.uuid,
            bookingUuid: booking.uuid,
            reason: reportReason,
            description: reportDesc.trim() || null,
          },
        },
      });
      Alert.alert("Reporte enviado", "Nuestro equipo lo revisará.");
      setReportOpen(false);
      setReportReason("");
      setReportDesc("");
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo enviar el reporte.");
    }
  };

  return {
    loading,
    booking,
    pro,
    cancelling,
    reviewing,
    reporting,
    cancelOpen,
    setCancelOpen,
    reviewOpen,
    setReviewOpen,
    reportOpen,
    setReportOpen,
    rating,
    setRating,
    comment,
    setComment,
    reportReason,
    setReportReason,
    reportDesc,
    setReportDesc,
    handleCancel,
    handleReview,
    handleReport,
  };
};
