import React from "react";
import { useFocusEffect } from "expo-router";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import {
  IS_FOLLOWING,
  FOLLOW_PROFESSIONAL,
  UNFOLLOW_PROFESSIONAL,
} from "@/utils/querys";

/**
 * Seguir / dejar de seguir a un profesional con UI optimista: el botón y el
 * contador cambian al instante y se revierten si la mutación falla.
 */
export const useFollow = (
  professionalUuid?: string | null,
  initialCount = 0,
) => {
  const { user } = useAuth();
  const toast = useToast();

  const { data, refetch } = useQuery(IS_FOLLOWING, {
    variables: {
      followerUuid: user?.uuid ?? "",
      professionalUuid: professionalUuid ?? "",
    },
    skip: !user?.uuid || !professionalUuid,
    fetchPolicy: "cache-and-network",
  });

  const [follow] = useMutation(FOLLOW_PROFESSIONAL);
  const [unfollow] = useMutation(UNFOLLOW_PROFESSIONAL);

  // Optimista: null = sin override (usa el valor del servidor).
  const [override, setOverride] = React.useState<boolean | null>(null);
  const [delta, setDelta] = React.useState(0);
  const serverValue: boolean = data?.isFollowing ?? false;
  const isFollowing = override ?? serverValue;
  const followersCount = Math.max(0, initialCount + delta);

  // Al volver a la pantalla, consulta de nuevo el estado real: el usuario pudo
  // dejar de seguir desde "Siguiendo" (la pantalla queda montada en el stack y
  // la caché conservaría el valor viejo). Se descarta el override optimista.
  useFocusEffect(
    React.useCallback(() => {
      if (!user?.uuid || !professionalUuid) return;
      setOverride(null);
      refetch();
    }, [user?.uuid, professionalUuid, refetch]),
  );

  // Cuando llega un conteo fresco del servidor (refetch del perfil), ese valor
  // YA incluye nuestra acción: se descarta el delta optimista para no duplicar.
  React.useEffect(() => {
    setDelta(0);
  }, [initialCount]);

  const toggle = async () => {
    if (!user?.uuid || !professionalUuid) return;
    const next = !isFollowing;
    setOverride(next);
    setDelta((d) => d + (next ? 1 : -1));
    try {
      const variables = { followerUuid: user.uuid, professionalUuid };
      if (next) await follow({ variables });
      else await unfollow({ variables });
    } catch {
      // Revertir el optimismo si falló.
      setOverride(!next);
      setDelta((d) => d + (next ? -1 : 1));
      toast.error("No se pudo actualizar el seguimiento.");
    }
  };

  return { isFollowing, followersCount, toggle };
};
