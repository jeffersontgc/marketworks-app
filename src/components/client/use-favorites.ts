import React from "react";
import { useQuery, useMutation, useApolloClient } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import {
  MY_FAVORITE_UUIDS,
  TOGGLE_SERVICE_FAVORITE,
  TOGGLE_PROFESSIONAL_FAVORITE,
} from "@/utils/querys";

/**
 * Fuente única de favoritos. Todas las cards/pantallas usan ESTA query
 * (compartida vía caché de Apollo → un solo fetch) y estos toggles con
 * actualización optimista de la caché: el corazón cambia al instante en toda
 * la app y se revierte si la mutación falla.
 */
export const useFavorites = () => {
  const { user } = useAuth();
  const toast = useToast();
  const client = useApolloClient();
  const userUuid = user?.uuid ?? "";

  // cache-first: aunque haya muchas cards montadas con este hook, la red se
  // toca UNA vez; después todas leen/reaccionan a la misma caché.
  const { data } = useQuery(MY_FAVORITE_UUIDS, {
    variables: { userUuid },
    skip: !user?.uuid,
    fetchPolicy: "cache-first",
  });

  const [toggleServiceMut] = useMutation(TOGGLE_SERVICE_FAVORITE);
  const [toggleProfessionalMut] = useMutation(TOGGLE_PROFESSIONAL_FAVORITE);

  const serviceSet = React.useMemo(
    () => new Set<string>(data?.myFavoriteUuids?.serviceUuids ?? []),
    [data],
  );
  const professionalSet = React.useMemo(
    () => new Set<string>(data?.myFavoriteUuids?.professionalUuids ?? []),
    [data],
  );

  const isServiceFavorite = (uuid?: string | null) =>
    !!uuid && serviceSet.has(uuid);
  const isProfessionalFavorite = (uuid?: string | null) =>
    !!uuid && professionalSet.has(uuid);

  /** Agrega/quita un uuid de la lista en caché (optimista, para toda la app). */
  const writeUuids = (
    key: "serviceUuids" | "professionalUuids",
    uuid: string,
    add: boolean,
  ) => {
    client.cache.updateQuery(
      { query: MY_FAVORITE_UUIDS, variables: { userUuid } },
      (prev) => {
        const current: string[] = prev?.myFavoriteUuids?.[key] ?? [];
        const next = add
          ? [...new Set([...current, uuid])]
          : current.filter((u) => u !== uuid);
        return {
          myFavoriteUuids: {
            __typename: "FavoriteUuids",
            serviceUuids: prev?.myFavoriteUuids?.serviceUuids ?? [],
            professionalUuids: prev?.myFavoriteUuids?.professionalUuids ?? [],
            [key]: next,
          },
        };
      },
    );
  };

  const toggleService = async (serviceUuid?: string | null) => {
    if (!user?.uuid || !serviceUuid) return;
    const next = !serviceSet.has(serviceUuid);
    writeUuids("serviceUuids", serviceUuid, next);
    try {
      await toggleServiceMut({ variables: { userUuid, serviceUuid } });
    } catch {
      writeUuids("serviceUuids", serviceUuid, !next); // revertir
      toast.error("No se pudo actualizar el favorito.");
    }
  };

  const toggleProfessional = async (professionalUuid?: string | null) => {
    if (!user?.uuid || !professionalUuid) return;
    const next = !professionalSet.has(professionalUuid);
    writeUuids("professionalUuids", professionalUuid, next);
    try {
      await toggleProfessionalMut({ variables: { userUuid, professionalUuid } });
    } catch {
      writeUuids("professionalUuids", professionalUuid, !next);
      toast.error("No se pudo actualizar el favorito.");
    }
  };

  return {
    isServiceFavorite,
    isProfessionalFavorite,
    toggleService,
    toggleProfessional,
  };
};
