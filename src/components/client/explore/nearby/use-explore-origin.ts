import React from "react";
import { useQuery } from "@apollo/client";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { friendlyError } from "@/lib/errors";
import { getDeviceLocation } from "@/lib/location";
import { MY_ADDRESSES } from "@/utils/querys";
import { resolveFallbackOrigin, toAddressOrigin } from "./nearby.helpers";
import type { ExploreOrigin, SavedAddress } from "./nearby.types";

const EMPTY_ADDRESSES: SavedAddress[] = [];
const GPS_LABEL = "Su ubicación actual";

/**
 * Punto desde el que se calcula "cerca de usted": GPS si hay permiso; si no,
 * su dirección predeterminada; si no, el centro de su ciudad. El cliente
 * puede cambiarlo (otra dirección o volver al GPS).
 * Con `initialOrigin` (mapa completo) no se vuelve a pedir el GPS al entrar.
 */
export const useExploreOrigin = (initialOrigin?: ExploreOrigin) => {
  const { user } = useAuth();
  const toast = useToast();
  const [chosenOrigin, setChosenOrigin] = React.useState<ExploreOrigin | null>(
    initialOrigin ?? null,
  );
  const [isLocating, setIsLocating] = React.useState<boolean>(!initialOrigin);
  const hasInitialOriginRef = React.useRef<boolean>(!!initialOrigin);

  const { data } = useQuery<{ myAddresses: SavedAddress[] }>(MY_ADDRESSES, {
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const addresses = data?.myAddresses ?? EMPTY_ADDRESSES;
  const cityName = user?.city?.name;
  const fallbackOrigin = React.useMemo(
    () => resolveFallbackOrigin(addresses, cityName),
    [addresses, cityName],
  );

  // Al entrar se intenta el GPS una vez; sin permiso queda el respaldo, sin avisos.
  React.useEffect(() => {
    if (hasInitialOriginRef.current) return;
    let isCancelled = false;
    getDeviceLocation()
      .then((result) => {
        if (isCancelled || result.status !== "granted") return;
        setChosenOrigin({ ...result, label: GPS_LABEL, source: "gps" });
      })
      .catch(() => undefined) // sin GPS se usa el respaldo; no es un error para el cliente
      .finally(() => {
        if (!isCancelled) setIsLocating(false);
      });
    return () => {
      isCancelled = true;
    };
  }, []);

  /** "Usar mi ubicación": aquí sí se avisa si falta el permiso o falla. */
  const locateWithGps = React.useCallback(async () => {
    setIsLocating(true);
    try {
      const result = await getDeviceLocation();
      if (result.status !== "granted") {
        toast.warning("Active el permiso de ubicación en Ajustes.");
        return;
      }
      setChosenOrigin({ latitude: result.latitude, longitude: result.longitude, label: GPS_LABEL, source: "gps" });
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo obtener su ubicación."));
    } finally {
      setIsLocating(false);
    }
  }, [toast]);

  const chooseAddress = React.useCallback(
    (address: SavedAddress) => setChosenOrigin(toAddressOrigin(address)),
    [],
  );

  return {
    origin: chosenOrigin ?? fallbackOrigin,
    isLocating,
    addresses,
    locateWithGps,
    chooseAddress,
  };
};
