/**
 * Convierte un error de Apollo/GraphQL en un mensaje seguro para el usuario.
 *
 * - Errores de red → mensaje de conexión.
 * - Errores internos del servidor (`INTERNAL_SERVER_ERROR`, SQL, etc.) → NUNCA
 *   se muestran crudos: se devuelve el `fallback` genérico.
 * - Errores de cliente conocidos (validación / credenciales) → se muestra el
 *   mensaje del backend, que sí es apto para el usuario.
 */
export function friendlyError(err: any, fallback: string): string {
  if (err?.networkError) {
    return "Sin conexión. Revise su internet e intente de nuevo.";
  }
  const gqlError = err?.graphQLErrors?.[0];
  const code = gqlError?.extensions?.code as string | undefined;
  if (gqlError && code && code !== "INTERNAL_SERVER_ERROR") {
    return gqlError.message || fallback;
  }
  return fallback;
}
