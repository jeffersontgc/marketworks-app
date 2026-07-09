import React from "react";
import { useFocusEffect } from "expo-router";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { MY_SERVICES, UPDATE_SERVICE, REMOVE_SERVICE } from "@/utils/querys";

export interface Service {
  uuid: string;
  title: string;
  description: string;
  photo?: string | null;
  priceType: string;
  basePrice?: number | null;
  currency: string;
  isActive: boolean;
}

/** Lógica de la lista de servicios: query, activar/desactivar y eliminar. */
export const useServices = () => {
  const { user } = useAuth();
  const toast = useToast();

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
      toast.success("Disponibilidad actualizada");
    } catch (err: any) {
      toast.error(err.message || "No se pudo actualizar la disponibilidad.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeService({ variables: { uuid: deleteTarget.uuid } });
      await refetch();
      setDeleteTarget(null);
      toast.success("Servicio eliminado");
    } catch (err: any) {
      toast.error(err.message || "No se pudo eliminar el servicio.");
    }
  };

  return { loading, services, toggleActive, deleteTarget, setDeleteTarget, confirmDelete };
};
