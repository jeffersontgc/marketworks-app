# Autenticación

Toda la lógica de sesión vive en **`src/context/auth.tsx`** (`AuthProvider` + `useAuth`). Los guards por rol viven en los `_layout.tsx` de cada grupo (ver [`routing.md`](./routing.md)).

## Token

- **`access_token`** se guarda en **`expo-secure-store`** (no cookies). Helpers en `src/lib/auth-token.ts`:
  - `getToken(): Promise<string | null>`
  - `setToken(token): Promise<void>`
  - `clearToken(): Promise<void>`
- El `authLink` de Apollo lo lee en cada request y lo manda como `Bearer` (ver [`data.md`](./data.md)).

## API de `useAuth()`

```ts
const {
  user,                   // User | null (query `me`)
  loading,                // boolean (resuelve tras saber si hay token + correr `me`)
  hasActiveSubscription,  // true si subscription.status ∈ {ACTIVE, TRIALING}
  userDocs,               // UserDoc[] (query `myDocuments`)
  refetchDocs,            // () => Promise<void>
  signIn,                 // (LoginInput) => Promise<{ error, message? }>
  signUpClient,           // (RegisterInput) => Promise<{ error, message? }>
  signUpProfessional,     // (RegisterInput) => Promise<{ error, message? }>
  signOut,                // () => Promise<void>
  updateSession,          // () => Promise<void>  (refetch de `me`)
} = useAuth();
```

### Flujo de arranque

1. Al montar, `getToken()` decide `hasToken` (`true`/`false`).
2. La query **`me`** (`network-only`) corre solo si `hasToken` (`skip: !hasToken`). `myDocuments` (`cache-and-network`) igual.
3. Cuando `hasToken === false` → `user = null`, `loading = false`. Cuando llega `data.me` → `user = me`, `loading = false`.

### login / registro

- `signIn`, `signUpClient`, `signUpProfessional` llaman sus mutaciones (`login`, `registerClient`, `registerProfessional`), todas devuelven `{ accessToken, user }`.
- `finishAuth`: guarda el token en SecureStore (`setToken`), setea `user`, marca `hasToken`, y **redirige por rol** con `router.replace`: `PROFESSIONAL` → `/professional/dashboard`, si no → `/client/dashboard`.
- Devuelven `{ error: false }` en éxito o `{ error: true, message }` en fallo.

### Registro con ubicación GPS

`RegisterInput` (`src/graphql/types.ts`) incluye `location?: LatLng` (lat/long capturadas por **`components/auth/location-field.tsx`** con `expo-location`, no ciudad/municipio tentativos). Campos: `firstname`, `lastname`, `email`, `password`, `phone?`, `location?`, `workTypeUuid?`, `languages?`, `isBilingual?`, `handlesEmergencies?`, `cityUuid?`, `municipalityUuid?`.

## Operaciones GraphQL (inline en `context/auth.tsx`)

`login`, `registerClient`, `registerProfessional` (payload `{ accessToken, user { uuid email firstname lastname role {…} } }`), `logout`, `me` (perfil completo: contacto, ubicación, verificación, `unreadMessages`/`unreadNotifications`, `role`, `workType`, `city`, `municipality`, `subscription`), `myDocuments`.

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
