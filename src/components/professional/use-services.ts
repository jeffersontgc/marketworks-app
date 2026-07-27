import React from "react";
import { useFocusEffect } from "expo-router";
import { useQuery, useMutation, NetworkStatus } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import useDebounce from "@/hook/useDebounce";
import { MY_SERVICES, UPDATE_SERVICE, REMOVE_SERVICE } from "@/utils/querys";

export interface Service {
  uuid: string;
  title: string;
  description: string;
  photo?: string | null;
  priceType: string;
  basePrice?: number | null;
  currency: string;
  promoEnabled?: boolean | null;
  promoPrice?: number | null;
  promoStartAt?: string | null;
  promoEndAt?: string | null;
  promoActive?: boolean | null;
  effectivePrice?: number | null;
  isActive: boolean;
  work?: { uuid: string; name: string } | null;
}

const PAGE_SIZE = 10;

/** Lógica de la lista de servicios: query paginada, activar/desactivar y eliminar. */
export const useServices = () => {
  const { user } = useAuth();
  const toast = useToast();

  const professionalUuid = user?.uuid ?? "";

  // Buscador: `searchInput` alimenta el campo (responsivo); `search` es el valor
  // con debounce que viaja al backend tal cual. La normalización de espacios
  // (trim + colapsar repetidos) la hace el backend en el ILIKE.
  const [searchInput, setSearchInput] = React.useState("");
  const search = useDebounce(searchInput, 350);

  const queryVars = {
    professionalUuid,
    page: 1,
    take: PAGE_SIZE,
    search: search || null,
  };
  const { data, loading, refetch, fetchMore, networkStatus } = useQuery(
    MY_SERVICES,
    {
      variables: queryVars,
      skip: !user?.uuid,
      fetchPolicy: "cache-and-network",
      notifyOnNetworkStatusChange: true,
    },
  );
  const services: Service[] = data?.services?.data ?? [];
  const nextPage: number | null = data?.services?.nextPage ?? null;
  const refreshing = networkStatus === NetworkStatus.refetch;
  const loadingMore = networkStatus === NetworkStatus.fetchMore;

  const loadMore = React.useCallback(() => {
    if (nextPage == null || loadingMore) return;
    void fetchMore({
      variables: { page: nextPage },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) return prev;
        return {
          services: {
            ...fetchMoreResult.services,
            data: [
              ...(prev.services?.data ?? []),
              ...(fetchMoreResult.services?.data ?? []),
            ],
          },
        };
      },
    });
  }, [nextPage, loadingMore, fetchMore]);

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
            { query: MY_SERVICES, variables: queryVars },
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

  return {
    loading,
    services,
    toggleActive,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    refetch,
    refreshing,
    loadMore,
    loadingMore,
    nextPage,
    searchInput,
    setSearchInput,
    search,
  };
};
