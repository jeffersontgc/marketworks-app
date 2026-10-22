import * as Location from "expo-location";

export type DeviceLocationResult =
  | { status: "granted"; latitude: number; longitude: number }
  | { status: "denied" };

/**
 * Ubicación del dispositivo con permiso de primer plano. Usa la última conocida
 * si existe (instantánea) y si no pide una lectura con precisión media: para
 * "cerca de usted" no hace falta el GPS fino, y responde más rápido.
 */
export const getDeviceLocation = async (): Promise<DeviceLocationResult> => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") return { status: "denied" };
  const position =
    (await Location.getLastKnownPositionAsync()) ??
    (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
  return {
    status: "granted",
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
};
