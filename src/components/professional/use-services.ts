import React from "react";
import { Alert } from "react-native";
import { useFocusEffect } from "expo-router";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { MY_SERVICES, UPDATE_SERVICE, REMOVE_SERVICE } from "@/utils/querys";

export interface Service {
  uuid: string;
  title: string;
  description: string;
  priceType: string;
  basePrice?: number | null;
  currency: string;
  isActive: boolean;
}

/** Lógica de la lista de servicios: query, activar/desactivar y eliminar. */
export const useServices = () => {
  const { user } = useAuth();

  const professionalUuid = user?.uuid ?? "";
  const { data, loading, refetch } = useQuery(MY_SERVICES, {
    variables: { professionalUuid },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const services: Service[] = data?.services?.data ?? [];

  const [updateService] = useMutation(UPDATE_SERVICE);
  const [removeService] = useMutation(REMOVE_SERVICE);
  const [deleteTarget, setDeleteTarget] = React.useState<Service | null>(null);

  // Refresca al volver del formulario.
  useFocusEffect(
    React.useCallback(() => {
      if (user?.uuid) refetch();
    }, [user?.uuid, refetch]),
  );

  const toggleActive = async (s: Service) => {
    const next = !s.isActive;
    try {
      await updateService({
        variables: { input: { uuid: s.uuid, isActive: next } },
        // UI optimista idiomática de Apollo: la respuesta simulada dispara el
        // `update`, que escribe el nuevo `isActive` en la caché al instante. Si
        // la mutación falla, Apollo revierte la capa optimista automáticamente.
        optimisticResponse: {
          updateService: { __typename: "SuccessResponse", status: "ok" },
        },
        update: (cache) => {
          cache.updateQuery(
            { query: MY_SERVICES, variables: { professionalUuid } },
            (prev) =>
              prev
                ? {
                    ...prev,
                    services: {
                      ...prev.services,
                      data: prev.services.data.map((svc: Service) =>
                        svc.uuid === s.uuid ? { ...svc, isActive: next } : svc,
                      ),
                    },
                  }
                : prev,
          );
        },
      });
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo actualizar.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeService({ variables: { uuid: deleteTarget.uuid } });
      await refetch();
      setDeleteTarget(null);
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo eliminar.");
    }
  };

  return { loading, services, toggleActive, deleteTarget, setDeleteTarget, confirmDelete };
};
