import { useCallback } from "react";
import { useRouter, type Href } from "expo-router";

/**
 * Vuelve a la pantalla anterior conservando su estado (scroll, filtros). Si no
 * hay historial —p. ej. se abrió desde una notificación push—, reemplaza por
 * `fallbackHref` para no dejar al usuario sin salida.
 */
export const useGoBack = (fallbackHref: Href) => {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace(fallbackHref);
  }, [router, fallbackHref]);
};
