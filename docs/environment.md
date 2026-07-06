# Variables de entorno

Las variables **`EXPO_PUBLIC_*`** se embeben en el bundle (son públicas, llegan al cliente). No pongas secretos del servidor.

| Variable | Default en código | Usada en | Descripción |
| -------- | ----------------- | -------- | ----------- |
| `EXPO_PUBLIC_API_URL` | `http://localhost:3000` | `lib/config.ts`, `lib/upload.ts`, `messages/chat-thread.tsx` | Base URL del backend (REST `/files/uploadFile` + socket `/conversations`). |
| `EXPO_PUBLIC_GRAPHQL_URL` | `${API_URL}/graphql` | `lib/apollo.ts`, `lib/config.ts` | Endpoint GraphQL. Solo hace falta si NO está en `{API_URL}/graphql`. |
| `EXPO_PUBLIC_STRIPE_PRICE_ID` | — (sin default) | flujo de suscripción del profesional | Price ID del plan Pro para el checkout. |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | — (sin default) | `app/(auth)/login.tsx` (`Google.useIdTokenAuthRequest`) | OAuth Web Client ID de Google (Sign-In con `expo-auth-session`). |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | — (sin default) | `app/(auth)/login.tsx` (`Google.useIdTokenAuthRequest`) | OAuth Android Client ID de Google (Sign-In con `expo-auth-session`). |

> **Google Sign-In:** las dos vars `EXPO_PUBLIC_GOOGLE_*` habilitan el botón "Continuar con Google" del login (deps `expo-auth-session` + `expo-crypto`). Sin ellas el request no se inicializa y el botón queda deshabilitado. Ver [`auth.md`](./auth.md).

## Archivos de entorno

- **`.env`** — valores locales (no se commitea con datos reales).
- **`.env.example`** — plantilla local. Recuerda: `localhost` no sirve en dispositivo. Usá:
  - Emulador Android → `http://10.0.2.2:3000`
  - Teléfono físico → `http://<IP-LAN-de-tu-PC>:3000`
  - iOS simulator → `http://localhost:3000`
- **`.env.production.example`** — plantilla de producción (HTTPS + dominio real; las apps publicadas bloquean HTTP no seguro). Con EAS, lo recomendado es definir las vars por perfil en `eas.json` o como secrets (`eas secret:create`).

En `eas.json` ya hay `env` por perfil: `preview` usa `EXPO_PUBLIC_API_URL=http://192.168.123.39:3000` (IP LAN de ejemplo); `production` usa `https://api.marketworks.com`.

## Google Maps API key (NO va en env)

La key del mapa de cobertura (`react-native-maps`, Android) se configura en **`app.json`**, no en variables de entorno:

```
expo.android.config.googleMaps.apiKey
```

> En el `app.json` actual todavía no está seteada; hay que agregarla bajo `android.config.googleMaps` para que el mapa cargue en el APK/dev build de Android. iOS usa Apple Maps (sin key).

## Notas de red y arranque

- **`usesCleartextTraffic: true`** está activado en `app.json` (vía `expo-build-properties`) para permitir HTTP en desarrollo/preview (backend sin HTTPS). En producción usá HTTPS.
- **Reiniciar con caché limpia** tras tocar `.env`, tokens o config: `npx expo start -c`.
- `android.package` = `com.marketworks.app`; `scheme` = `marketworksapp`; EAS `projectId` en `app.json` → `extra.eas.projectId`.
