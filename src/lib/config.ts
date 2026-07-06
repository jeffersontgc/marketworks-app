/**
 * Endpoints del backend. En dispositivo/emulador `localhost` no apunta a tu PC:
 * configurá `EXPO_PUBLIC_API_URL` con la IP LAN (ej. http://192.168.1.50:3000)
 * o `http://10.0.2.2:3000` en el emulador Android.
 */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

export const GRAPHQL_URL =
  process.env.EXPO_PUBLIC_GRAPHQL_URL ?? `${API_URL}/graphql`;
