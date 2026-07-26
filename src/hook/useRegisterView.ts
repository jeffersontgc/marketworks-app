import React from "react";
import { useMutation } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { REGISTER_VIEW } from "@/utils/querys";

type ViewType = "PROFILE" | "SERVICE";

interface Args {
  type: ViewType;
  professionalUuid?: string | null;
  serviceUuid?: string | null;
}

/**
 * Registra UNA vez (por montaje) una vista de perfil o de servicio. Es una
 * métrica: la llamada es silenciosa (los errores no molestan al usuario) y el
 * backend ignora auto-vistas. Se dispara cuando el objetivo ya está disponible.
 */
export const useRegisterView = ({ type, professionalUuid, serviceUuid }: Args) => {
  const { user } = useAuth();
  const [registerView] = useMutation(REGISTER_VIEW);
  const firedRef = React.useRef(false);

  React.useEffect(() => {
    if (firedRef.current || !user?.uuid) return;
    const targetReady = type === "SERVICE" ? !!serviceUuid : !!professionalUuid;
    if (!targetReady) return;
    firedRef.current = true;
    registerView({
      variables: {
        input: {
          viewerUuid: user.uuid,
          type,
          professionalUuid: professionalUuid ?? null,
          serviceUuid: serviceUuid ?? null,
        },
      },
    }).catch(() => {
      // Silencioso: es una métrica, no debe interrumpir al usuario.
    });
  }, [user?.uuid, type, professionalUuid, serviceUuid, registerView]);
};
