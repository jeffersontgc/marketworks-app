# Arquitectura de la app

## Stack

| Área            | Tecnología |
| --------------- | ---------- |
| Framework       | **Expo SDK ~56** (`expo ~56.0.12`) + **Expo Router ~56** (routing file-based en `src/app/`) |
| Runtime         | React **19.2** + React Native **0.85** |
| Lenguaje        | TypeScript (`~6.0.3`) |
| Estilos         | **NativeWind v5 (preview)** + **`react-native-css`** + Tailwind v4 — **CSS-first** (`@theme` en `src/global.css`, sin `tailwind.config.js`, sin `babel.config.js`) |
| Datos           | **Apollo Client 3** (`@apollo/client ^3.14`) con `ApolloProvider` normal (sin SSR) |
| Formularios     | `react-hook-form` (vía `Controller`) |
| Iconos          | `lucide-react-native` |
| Fuentes         | `@expo-google-fonts/sora` + `@expo-google-fonts/plus-jakarta-sans` + `expo-font` |
| Realtime        | `socket.io-client` (chat) |
| Mapas           | `react-native-maps` (cobertura del profesional) + `expo-location` (GPS) |
| Gráficos        | `react-native-gifted-charts` (+ `react-native-svg`) — analytics del profesional |
| Fechas nativas  | `@react-native-community/datetimepicker` |
| Archivos        | `expo-image-picker` (foto de perfil), `expo-document-picker` (documentos/chat) |
| Token seguro    | `expo-secure-store` |
| Áreas seguras   | `react-native-safe-area-context` |
| Teclado         | `react-native-keyboard-aware-scroll-view` |
| Imágenes        | `expo-image` (vía wrapper `@/tw/image`) |
| Animación       | `react-native-reanimated` (+ `react-native-worklets`) |
| Navegador       | `expo-web-browser` (checkout de Stripe / portal) |
| Utilidades      | `clsx`, `tailwind-merge` |

## Configuración de estilos (CSS-first, sin config JS)

A diferencia de un setup NativeWind clásico, aquí:

- **No hay `tailwind.config.js` ni `babel.config.js`.** Los tokens y utilidades salen de `src/global.css` (`@theme`), importado en `src/app/_layout.tsx`.
- **`metro.config.js`** aplica `withNativewind(config, { inlineVariables: false, globalClassNamePolyfill: false })`. El `globalClassNamePolyfill: false` significa que **`className` NO se inyecta globalmente** — por eso existen los wrappers `@/tw` (§ ver [`standar_ui.md`](./standar_ui.md)).
- **`postcss.config.mjs`** usa `@tailwindcss/postcss` (requerido para Tailwind v4).
- `nativewind-env.d.ts` / `expo-env.d.ts` dan los tipos.
- `resolutions`/`overrides` fijan `lightningcss@1.30.1` (compatibilidad del compilador CSS).

## Root layout — providers (`src/app/_layout.tsx`)

Orden de montaje (una sola vez, en la raíz):

```
SafeAreaProvider
  └─ StatusBar (style="dark", global)
  └─ ApolloProvider (client de src/lib/apollo.ts)
       └─ AuthProvider (src/context/auth.tsx)
            └─ GlobalProvider (src/context/global.tsx)
                 └─ ToastProvider (src/context/toast.tsx)
                      └─ Stack (screenOptions: headerShown false)
```

- Carga fuentes con `useFonts` (`Sora_800ExtraBold`, `PlusJakartaSans_400/600/700`) y mantiene el splash (`expo-splash-screen`) hasta que cargan.
- Importa `../global.css` (tokens + utilidades).
- **`<StatusBar style="dark" />` global** (los fondos son claros); solo `welcome`/`index` (fondos oscuros) usan `style="light"`.
- Los otros dos contextos (`ProfessionalProvider`, `ClientProvider`) **no** van en la raíz: se montan en el `_layout.tsx` de su rol (ver la capa de contextos abajo y [`auth.md`](./auth.md)).
- **No hay middleware** como en la web: los guards de rol viven en los `_layout.tsx` de cada grupo (ver [`routing.md`](./routing.md)).

## Capa de contextos (5 providers, `src/context/`)

Los contextos guardan **identidad y estado de UI transversal**; **nunca** data de servidor cruda (reservas/servicios/etc. siguen en Apollo).

| Contexto | Hook | Monta en | Expone |
| -------- | ---- | -------- | ------ |
| `auth.tsx` | `useAuth()` | raíz | Identidad/sesión: `user`, `loading`, `signIn`, `signInWithGoogle(idToken)`, `signUpClient`, `signUpProfessional`, `signOut`, `updateSession` |
| `global.tsx` | `useGlobal()` | raíz (dentro de `AuthProvider`) | UI transversal a ambos roles: `unreadNotifications`, `unreadMessages`, `refreshSession()` |
| `toast.tsx` | `useToast()` | raíz (dentro de `GlobalProvider`) | Notificaciones estandarizadas: `success`, `error`, `warning`, `info` (ver [`standar_ui.md`](./standar_ui.md)) |
| `professional.tsx` | `useProfessional()` | `app/professional/_layout.tsx` | Transversal del profesional: `hasActiveSubscription`, `userDocs`, `refetchDocs` |
| `client.tsx` | `useClient()` | `app/client/_layout.tsx` | Transversal del cliente: `location` (lat/long sembrada del perfil), `setLocation`. **Nota:** el descubrimiento por ubicación ("Cerca de usted") filtra por **ciudad** del cliente (`user.city`), no por este `location` GPS. |

Ver el detalle de cada API en [`auth.md`](./auth.md).

## Estructura de carpetas (`src/`)

```
src/
├── app/                 ← rutas (Expo Router): _layout raíz, (auth)/, client/, professional/
├── components/          ← por módulo (ui, layout, auth, client, professional, profile, dashboard, analytics, messages, notifications)
├── context/             ← auth.tsx, global.tsx (raíz) · professional.tsx, client.tsx (por rol)
├── hook/                ← useDebounce.ts
├── lib/                 ← apollo.ts, auth-token.ts (SecureStore), config.ts, upload.ts, errors.ts (friendlyError), google-auth.ts
├── tw/                  ← wrappers CSS (index.tsx, image.tsx, animated.tsx)
├── utils/               ← querys.ts (GraphQL), data.ts (catálogos), utils.ts (helpers)
├── graphql/             ← enums.ts + types.ts (espejo del backend; codegen diferido)
└── global.css           ← tokens @theme + fuentes
```

Ver el mapa completo en [`PROJECT_STRUCTURE_CONTEXT.md`](./PROJECT_STRUCTURE_CONTEXT.md).

## Módulos nativos: Expo Go vs dev build

| Módulo | ¿Corre en Expo Go? | Nota |
| ------ | ------------------ | ---- |
| Apollo, socket.io, react-hook-form, lucide, fuentes, safe-area, keyboard-aware, reanimated | ✅ Sí | JS puro / incluidos en el runtime de Expo Go |
| `expo-location` (GPS del registro y perfil) | ✅ Sí | `LocationField` funciona en Expo Go |
| `expo-image-picker`, `expo-document-picker`, `expo-secure-store`, `@react-native-community/datetimepicker` | ✅ Sí | módulos incluidos en Expo Go |
| `expo-image-manipulator` (resize 16:9 de banners de servicio) | ✅ Sí | incluido en Expo Go |
| **`@maplibre/maplibre-react-native`** (mapa de cobertura/detalle) | ❌ No | Requiere **dev build** o APK. |
| **`expo-calendar`** ("Agregar al calendario" en el detalle de reserva) | ❌ No | Requiere **dev build** o APK. Usa `calendar.addEventWithForm()` (formulario nativo; iOS con acceso de solo escritura). Plugin configurado en `app.json`. |
| **`expo-notifications`** (push) | ❌ No | Requiere **dev build** + Firebase: `google-services.json` en la raíz + clave FCM V1 subida a EAS (`eas credentials`). El envío lo hace el backend vía Expo Push API. |
| **`react-native-gifted-charts` con degradado** + `react-native-linear-gradient` | ⚠️ Parcial | La librería `react-native-linear-gradient` es nativa → **dev build**. Sin dev build, evitar degradados en las gráficas. |

Regla: para probar mapas y gráficas con degradado, generar un **dev client** (`eas build --profile development`) o el **APK preview** (`eas build -p android --profile preview`). Ver [`PROJECT_STRUCTURE_CONTEXT.md`](./PROJECT_STRUCTURE_CONTEXT.md) para los comandos.

## Diferencias clave con la web

- **Sin SSR** → Apollo se monta con `ApolloProvider` normal (no `experimental-nextjs-app-support`).
- **Sin middleware** → guards por layout de rol.
- **Sin cookies** → token en `expo-secure-store` (ver [`auth.md`](./auth.md)).
- **`className` no global** → wrappers `@/tw` obligatorios.
- **Sin refresh token todavía** (v1): ante `UNAUTHENTICATED` se cierra sesión (TODO en `lib/auth-token.ts`).
