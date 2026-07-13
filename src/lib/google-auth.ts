/**
 * Acceso a Google Sign-In (expo-auth-session) tolerante a builds sin el módulo
 * nativo. Si `expo-auth-session` no está en el APK (no se reconstruyó tras
 * instalarlo) o faltan los Client ID, `googleAvailable` es false y el hook
 * devuelve stubs — así el login no crashea. Al configurar todo, Google se activa
 * solo.
 */

/* eslint-disable @typescript-eslint/no-require-imports */
let GoogleProviders: {
  useIdTokenAuthRequest: (config: {
    androidClientId?: string;
    webClientId?: string;
  }) => [unknown, { type?: string; params?: { id_token?: string } } | null, () => Promise<unknown>];
} | null = null;

try {
  GoogleProviders = require("expo-auth-session/providers/google");
} catch {
  GoogleProviders = null;
}

const androidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

export const googleAvailable = !!GoogleProviders && !!androidClientId && !!webClientId;

export const googleUnavailableMessage = !GoogleProviders
  ? "Reconstruya la app (con expo-auth-session) para usar Google."
  : "Configure EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID y EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID para usar Google.";

type GoogleIdTokenResult = [
  unknown,
  { type?: string; params?: { id_token?: string } } | null,
  () => Promise<unknown>,
];

/** Hook de idToken de Google. Devuelve stubs si el módulo nativo no está. */
export function useGoogleIdToken(): GoogleIdTokenResult {
  if (GoogleProviders && androidClientId && webClientId) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return GoogleProviders.useIdTokenAuthRequest({
      androidClientId,
      webClientId,
    });
  }
  return [null, null, async () => undefined];
}
