# Autenticación

La **identidad/sesión** vive en **`src/context/auth.tsx`** (`AuthProvider` + `useAuth`), montado en la raíz. El estado transversal se reparte en otros 3 contextos (ver [`architecture.md`](./architecture.md) → *Capa de contextos*): `global.tsx` (`useGlobal`: contadores + `refreshSession`), `professional.tsx` (`useProfessional`: suscripción + documentos) y `client.tsx` (`useClient`: ubicación de búsqueda). Los guards por rol viven en los `_layout.tsx` de cada grupo (ver [`routing.md`](./routing.md)).

> Los contextos **no** guardan data de servidor (reservas/servicios siguen en Apollo); solo identidad y señales de UI.

## Token

- **`access_token`** se guarda en **`expo-secure-store`** (no cookies). Helpers en `src/lib/auth-token.ts`:
  - `getToken(): Promise<string | null>`
  - `setToken(token): Promise<void>`
  - `clearToken(): Promise<void>`
- El `authLink` de Apollo lo lee en cada request y lo manda como `Bearer` (ver [`data.md`](./data.md)).

## API de `useAuth()` (solo identidad/sesión)

```ts
const {
  user,                 // User | null (query `me`)
  loading,              // boolean (resuelve tras saber si hay token + correr `me`)
  signIn,               // (LoginInput) => Promise<{ error, message? }>
  signInWithGoogle,     // (idToken: string) => Promise<{ error, message? }>
  signUpClient,         // (RegisterInput) => Promise<{ error, message? }>
  signUpProfessional,   // (RegisterInput) => Promise<{ error, message? }>
  signOut,              // () => Promise<void>
  updateSession,        // () => Promise<void>  (refetch de `me`)
} = useAuth();
```

> `hasActiveSubscription`, `userDocs` y `refetchDocs` **ya no están en `useAuth`**: se movieron a **`useProfessional()`** (`src/context/professional.tsx`). Los contadores de no leídos y `refreshSession()` están en **`useGlobal()`** (`src/context/global.tsx`).

### Contextos transversales

```ts
// src/context/global.tsx — montado en la raíz, dentro de AuthProvider
const { unreadNotifications, unreadMessages, refreshSession } = useGlobal();

// src/context/professional.tsx — montado en app/professional/_layout.tsx
const { hasActiveSubscription, userDocs, refetchDocs } = useProfessional();
//   hasActiveSubscription: true si user.subscription.status ∈ {ACTIVE, TRIALING}
//   userDocs: UserDoc[] (query `myDocuments`, cache-and-network)

// src/context/client.tsx — montado en app/client/_layout.tsx
const { location, setLocation } = useClient();
//   location: { latitude, longitude } | null — sembrada del perfil (user.latitude/longitude)
```

### Flujo de arranque

1. Al montar, `getToken()` decide `hasToken` (`true`/`false`).
2. La query **`me`** (`network-only`) corre solo si `hasToken` (`skip: !hasToken`). (`myDocuments` ahora corre en `useProfessional()`, no acá.)
3. Cuando `hasToken === false` → `user = null`, `loading = false`. Cuando llega `data.me` → `user = me`, `loading = false`.

### login / registro / Google

- `signIn`, `signUpClient`, `signUpProfessional` llaman sus mutaciones (`login`, `registerClient`, `registerProfessional`); `signInWithGoogle(idToken)` llama `loginWithGoogle` (`LOGIN_WITH_GOOGLE` de `utils/querys.ts`). Todas devuelven `{ accessToken, user }`.
- `finishAuth`: guarda el token en SecureStore (`setToken`), setea `user`, marca `hasToken`, y **redirige por rol** con `router.replace`: `PROFESSIONAL` → `/professional/dashboard`, si no → `/client/dashboard`.
- Devuelven `{ error: false }` en éxito o `{ error: true, message }` en fallo.

### Google Sign-In (login)

`app/(auth)/login.tsx` usa **`expo-auth-session`** (`Google.useIdTokenAuthRequest`) para el botón **"Continuar con Google"**: al volver del consentimiento obtiene `id_token` y lo pasa a `signInWithGoogle(idToken)`. Requiere:

- Dependencias `expo-auth-session` y `expo-crypto` (más `expo-web-browser`, que llama `WebBrowser.maybeCompleteAuthSession()`).
- Variables de entorno `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` y `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` (ver [`environment.md`](./environment.md)).

### Restablecer contraseña

`app/(auth)/forgot-password.tsx` hace el reset en **2 pasos**: (1) correo → mutación `REQUEST_PASSWORD_RESET` (`requestPasswordReset(email)`); (2) código de 6 dígitos + nueva contraseña → mutación `RESET_PASSWORD` (`resetPassword(email, code, newPassword)`). Ambas en `utils/querys.ts`. Se accede desde el enlace "¿Olvidó su contraseña?" del login.

### Registro con ubicación GPS

`RegisterInput` (`src/graphql/types.ts`) incluye `location?: LatLng` (lat/long capturadas por **`components/auth/location-field.tsx`** con `expo-location`, no ciudad/municipio tentativos). Campos: `firstname`, `lastname`, `email`, `password`, `phone?`, `location?`, `workTypeUuid?`, `languages?`, `isBilingual?`, `handlesEmergencies?`, `cityUuid?`, `municipalityUuid?`.

## Operaciones GraphQL (inline en `context/auth.tsx`)

`login`, `registerClient`, `registerProfessional` (payload `{ accessToken, user { uuid email firstname lastname role {…} } }`), `logout`, `me` (perfil completo: contacto, ubicación, verificación, `unreadMessages`/`unreadNotifications`, `role`, `workType`, `city`, `municipality`, `subscription`). El documento `LOGIN_WITH_GOOGLE` se importa de `utils/querys.ts`. La query `myDocuments` ahora vive inline en `context/professional.tsx`.

## Sesión expirada

El `errorLink` de Apollo (ver [`data.md`](./data.md)) detecta `UNAUTHENTICATED`, limpia el token y llama al callback que el `AuthProvider` registró vía `setOnUnauthenticated`: setea `user = null`, `hasToken = false` y `router.replace("/login")`.

## Logout

`signOut()` llama la mutación `logout`, luego `clearToken()`, resetea `user`/`hasToken` y `router.replace("/login")`. Si el backend falla, igual cierra sesión localmente.

## Guards por layout (reemplazan al middleware web)

Cada grupo de rol valida en su `_layout.tsx`:

- `client/_layout.tsx`: `loading` → `Loader`; sin `user` → `/login`; `role === PROFESSIONAL` → `/professional/dashboard`.
- `professional/_layout.tsx`: `loading` → `Loader`; sin `user` → `/login`; `role !== PROFESSIONAL` → `/client/dashboard`.
- `app/index.tsx` (gate raíz): mismo criterio para el destino inicial.

## TODO: refresh nativo

La web renueva el access token con un **refresh token en cookie httpOnly** (`mutation refreshToken`). En RN no hay cookie httpOnly automática, así que **v1 no refresca**: ante `UNAUTHENTICATED` se cierra sesión (ver comentario en `lib/auth-token.ts`). Cuando el backend exponga un refresh que acepte un refresh token almacenado (p. ej. en SecureStore), implementar el renovado en `auth-token.ts` + `errorLink`.
