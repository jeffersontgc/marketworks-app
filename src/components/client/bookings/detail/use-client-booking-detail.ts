import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@apollo/client";
import { CLIENT_BOOKING_DETAIL } from "@/utils/querys";
import type { ClientBookingDetail } from "./types";

/**
 * Datos del detalle de reserva del cliente. Regla de dominio: el cliente NO
 * ve la dirección/mapa del trabajo (la query ni siquiera los pide).
 */
export const useClientBookingDetail = () => {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();

  const { data, loading, error, refetch } = useQuery<{ booking: ClientBookingDetail | null }>(
    CLIENT_BOOKING_DETAIL,
    {
      variables: { uuid: uuid ?? "" },
      skip: !uuid,
      fetchPolicy: "cache-and-network",
    },
  );

  return {
    booking: data?.booking ?? null,
    isLoading: loading,
    error,
    refetch,
  };
};
