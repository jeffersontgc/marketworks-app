# Contexto estructural del proyecto (mapa de onboarding)

Guía de "un vistazo" para entender cómo encaja todo en la **app móvil** de MarketWorks (`marketworks-app`). Para detalle por tema, ver los otros documentos de `docs/`.

## Qué es

App móvil (Expo + React Native) del marketplace **MarketWorks** (Nicaragua): conecta **clientes** con **profesionales** independientes verificados. Es el port de la webapp (`marketworks-fe`) manteniendo **misma paleta, componentes, datos y reglas de dominio**, contra el mismo backend NestJS (GraphQL). **No incluye landing ni marketing** (eso queda en web): abre en login/registro y, ya autenticado, en el dashboard del rol.

## Stack en una línea

Expo SDK ~56 + Expo Router · React 19.2 / RN 0.85 · NativeWind v5 (CSS-first) + `react-native-css` · Apollo Client 3 · socket.io · `expo-secure-store` · TypeScript.

## Cifras clave

- **11** componentes UI base (`components/ui/`): Button, TextField, Combobox, Modal, Loader, StatusBadge, Check, Switch, ServicePhoto, CenterModal, FormSection.
- **2** grupos de rol con Tabs (`client/`, `professional/`) + `(auth)`.
- **~40** operaciones GraphQL en `utils/querys.ts` (+ inline en `context/auth.tsx`, `context/professional.tsx` y `chat-thread.tsx`).
- **2** fuentes: Sora ExtraBold (display) + Plus Jakarta Sans (body).
- **6** tokens de marca + 3 alias heredados (`lime`/`violet`→coral, `mist`→cloud) en `global.css`.

## Árbol de carpetas (`src/`)

```
src/
├── app/                              ← rutas (Expo Router)
│   ├── _layout.tsx                   ← root: fonts + SafeAreaProvider + StatusBar + ApolloProvider + AuthProvider + GlobalProvider + Stack
│   ├── index.tsx                     ← gate: sin sesión → /welcome; con sesión → dashboard del rol
│   ├── showcase.tsx                  ← muestra de componentes (dev)
│   ├── (auth)/
│   │   ├── welcome.tsx · login.tsx · forgot-password.tsx
│   │   └── register/ index.tsx · client.tsx · professional.tsx
│   ├── client/                       ← Tabs (rol CLIENT), guard en _layout.tsx
│   │   ├── dashboard.tsx · notifications.tsx
│   │   ├── explore/ index.tsx (descubrimiento) · search.tsx (búsqueda) · [uuid].tsx · _layout.tsx
│   │   ├── profile/ index.tsx (menú) · info.tsx · addresses.tsx · _layout.tsx
│   │   ├── bookings/ index.tsx · [uuid].tsx · _layout.tsx
│   │   ├── messages/ index.tsx · [uuid].tsx · _layout.tsx
│   │   └── professional/ [uuid].tsx · _layout.tsx   (perfil público, oculto del tab)
│   └── professional/                 ← Tabs (rol PROFESSIONAL), guard en _layout.tsx
│       ├── dashboard.tsx · analytics.tsx · notifications.tsx
│       ├── services/ index.tsx · form.tsx · _layout.tsx
│       ├── bookings/ index.tsx · [uuid].tsx · _layout.tsx
│       ├── messages/ index.tsx · [uuid].tsx · _layout.tsx
│       ├── profile/ index.tsx · info.tsx · coverage.tsx · documents.tsx · verification.tsx · _layout.tsx
│       └── subscription/ index.tsx · success.tsx · cancel.tsx · _layout.tsx
│
├── components/
│   ├── ui/            ← Button, TextField, Combobox, Modal, Loader, StatusBadge, Check, Switch
│   ├── layout/        ← app-header (header compartido de ambos roles: marca + mensajes/notificaciones + avatar)
│   ├── auth/          ← auth-screen (shell), auth-brand, client/professional-register-form, location-field (GPS), region-fields (depto+municipio)
│   ├── client/        ← client-dashboard, explore-view (descubrimiento), search-view (búsqueda), service-detail-view, professional-profile-view, bookings-manager, client-profile-menu/info, client-addresses + use-*.ts + explore/ (secciones + filtros)
│   ├── professional/  ← services/bookings managers + service-form, service-attributes-form, schedule-editor, subscription-manager, verification-premium-card + use-*.ts
│   ├── profile/       ← info-form, profile-menu, section-header, circuit-pattern, coverage-manager, coverage-map (maps), documents-manager, verification-manager, profile-* + use-*.ts
│   ├── dashboard/     ← dashboard-view + use-dashboard
│   ├── analytics/     ← analytics-view (gifted-charts) + use-analytics
│   ├── messages/      ← chat-thread (socket.io), conversations-list
│   └── notifications/ ← notifications-view
│
├── tw/               ← wrappers CSS: index.tsx (View/Text/Pressable/ScrollView/TextInput/Link/…), image.tsx, animated.tsx
├── context/          ← auth.tsx + global.tsx + toast.tsx (raíz) · professional.tsx + client.tsx (montados por rol)
├── hook/             ← useDebounce.ts
├── lib/              ← apollo.ts, auth-token.ts (SecureStore), config.ts, upload.ts, errors.ts (friendlyError), google-auth.ts
├── utils/            ← querys.ts (GraphQL), data.ts (catálogos), utils.ts (helpers)
├── graphql/          ← enums.ts + types.ts (espejo del backend; codegen diferido)
└── global.css        ← tokens @theme + fuentes

Config raíz: app.json, eas.json, metro.config.js (withNativewind), postcss.config.mjs,
tsconfig.json / tsconfig.check.json, .env / .env.example / .env.production.example, package.json.
```

## Cómo encaja todo (flujo mental)

1. **Root layout** (`app/_layout.tsx`) carga fuentes + `global.css`, monta `StatusBar` global y `SafeAreaProvider → ApolloProvider → AuthProvider → GlobalProvider → Stack`.
2. **Gate** (`app/index.tsx`): según `useAuth().user`/`role` redirige a `/welcome` (sin sesión) o al dashboard del rol.
3. **`(auth)`**: welcome → login (con Google + "olvidó su contraseña") / registro (cliente/profesional). Login y registro comparten el shell `AuthScreen`; el registro captura ubicación GPS (`location-field`).
4. **Guards por layout**: `client/_layout.tsx` y `professional/_layout.tsx` validan sesión + rol, montan su contexto (`ClientProvider`/`ProfessionalProvider`) y los `Tabs` (reemplazan al middleware de la web). Mensajes y Perfil salen de la barra: se abren desde el `AppHeader`.
5. **Sesión y contextos**: `useAuth` (`context/auth.tsx`) expone identidad + acciones (incl. Google); el resto se reparte en `useGlobal` (contadores), `useProfessional` (suscripción/documentos) y `useClient` (ubicación). Token en `expo-secure-store`. Sin refresh en v1 (ver [`auth.md`](./auth.md)).
6. **Datos**: hooks de Apollo con documentos de `utils/querys.ts`. El backend filtra todo; `useDebounce` en inputs de texto. Chat realtime por socket.io; uploads por `lib/upload.ts`.
7. **UI**: wrappers `@/tw` + componentes de `components/ui/` + tokens de `global.css`, siguiendo [`standar_ui.md`](./standar_ui.md). Listas con `FlatList`; pantallas con `SafeAreaView`.

## Módulos nativos y Expo Go vs dev build

| Corre en Expo Go | Requiere dev build / APK |
| ---------------- | ------------------------ |
| Apollo, socket.io, react-hook-form, lucide, fuentes, reanimated, safe-area, keyboard-aware, `expo-location`, `expo-image-picker`, `expo-image-manipulator`, `expo-document-picker`, `expo-secure-store`, `datetimepicker` | **`@maplibre/maplibre-react-native`** (mapa de cobertura/detalle), **`expo-notifications`** (push: requiere además `google-services.json` + clave FCM V1 en EAS), **`react-native-linear-gradient`** (degradados de `gifted-charts`) |

## Cómo generar el APK

```bash
# Build de preview (APK instalable, distribución interna)
eas build -p android --profile preview

# Dev client (para probar módulos nativos con hot reload)
eas build -p android --profile development     # o iOS: -p ios

# Producción (app bundle .aab)
eas build -p android --profile production
```

- Perfiles definidos en `eas.json` (`development` → APK dev client; `preview` → APK interno con `EXPO_PUBLIC_API_URL` LAN; `production` → app-bundle con dominio HTTPS).
- Correr local: `npx expo start` (Expo Go) o `npx expo start -c` para limpiar caché tras cambios de config/env.
- Antes de mapas/gráficas con degradado, usar el **dev build** o el **APK preview** (no Expo Go).

## Dónde mirar según la tarea

| Necesito… | Voy a… |
| --------- | ------ |
| Construir/estilar una pantalla | [`standar_ui.md`](./standar_ui.md) |
| Reglas de código / estructura | [`standards.md`](./standards.md) |
| Entender el stack y el wiring | [`architecture.md`](./architecture.md) |
| Saber qué componente existe | [`components.md`](./components.md) |
| Agregar/entender una ruta | [`routing.md`](./routing.md) |
| Consultar/mutar datos | [`data.md`](./data.md) |
| Sesión / login / guards | [`auth.md`](./auth.md) |
| Variables de entorno | [`environment.md`](./environment.md) |
| Reglas de negocio | [`domain.md`](./domain.md) |
