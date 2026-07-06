import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "access_token";

/** Token de acceso en almacenamiento seguro (port del cookie web). */
export async function getToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setToken(token: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } catch {
    // no-op
  }
}

export async function clearToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // no-op
  }
}

// TODO(refresh): la web renueva el access token con un refresh token en cookie
// httpOnly (`mutation refreshToken`). En RN no hay cookie httpOnly automática;
// para v1, ante UNAUTHENTICATED se cierra sesión. Cuando el backend exponga un
// refresh que acepte un refresh token almacenado, implementar el renovado aquí.
