/**
 * Acceso a Google Sign-In (expo-auth-session) tolerante a builds sin el módulo
 * nativo. Si `expo-auth-session` no está en el APK (no se reconstruyó tras
 * instalarlo), `googleAvailable` es false y el hook devuelve stubs — así el
 * login no crashea. Al reconstruir con el módulo nativo, Google se activa solo.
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

export const googleAvailable = !!GoogleProviders;

type GoogleIdTokenResult = [
  unknown,
  { type?: string; params?: { id_token?: string } } | null,
  () => Promise<unknown>,
];

/** Hook de idToken de Google. Devuelve stubs si el módulo nativo no está. */
export function useGoogleIdToken(): GoogleIdTokenResult {
  if (GoogleProviders) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return GoogleProviders.useIdTokenAuthRequest({
      androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    });
  }
  return [null, null, async () => undefined];
}
