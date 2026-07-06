# Inventario de componentes

Todos en `src/components/`, organizados por módulo. Para la guía de uso y props detalladas, ver [`standar_ui.md`](./standar_ui.md).

## UI base — `components/ui/`

Sistema de diseño. **Reutilizarlos siempre; no crear equivalentes ad-hoc.** Misma API que la web (ver [`WEBAPP_TO_APP.md`](../../marketworks-fe/docs/WEBAPP_TO_APP.md)).

| Componente    | Archivo            | Props principales |
| ------------- | ------------------ | ----------------- |
| `Button`      | `button.tsx`       | `variant` (primary/secondary/accent), `size` (md/lg), `fullWidth`, `loading`, `loadingText`, `href`, `onPress`, `disabled`, `className`. `children` string o JSX. Renderiza `Pressable` (+ `router.push` si `href`). |
| `TextField`   | `text-field.tsx`   | `label`, `error?`, `helper?`, `isPassword?`, `className?` + props de `TextInput` (`value`, `onChangeText`, `onBlur`, `keyboardType`, `autoCapitalize`, `autoComplete`…). Rediseñado: alto ~54px, **estado de foco** (borde `ink`), label en `font-sans-medium`, placeholder suave. Usar con RHF vía `Controller`. |
| `Combobox`    | `combobox.tsx`     | `label`, `options` (`ComboboxOption[]`), `value` (string\|string[]), `onChange`, `isMulti?`, `placeholder?`, `isDisabled?`, `error?`, `hideLabel?`, `instanceId?` (no-op, solo paridad), `className?`. Abre `Modal` + `FlatList`. |
| `Modal`       | `modal.tsx`        | `open`, `onClose`, `title?`, `children`. `Modal` RN transparent, bottom-sheet en mobile. |
| `Loader`      | `loader.tsx`       | `label?`, `size?` (sm/md/lg), `inline?`, `className?`. `ActivityIndicator` coral, centrado por default. |
| `StatusBadge` | `status-badge.tsx` | `status` (`BookingStatus`), `size?` (sm/md), `className?`. Exporta `STATUS_LABEL(status)`. |
| `Check`       | `check.tsx`        | `verified?` (boolean\|null; `null` si falsy), `size?` (sm/md). Círculo coral + check. |
| `Switch`      | `switch.tsx`       | `checked`, `onChange(v)`, `label?`, `description?`. `Switch` RN, coral activo. |

> No existe `Scroller` (era OverlayScrollbars en la web); en RN se usa `ScrollView`/`FlatList` directo.

## Wrappers de estilo — `components/../tw/`

No son componentes de UI de negocio, pero **todo `className` pasa por acá**: `View`, `Text`, `Pressable`, `ScrollView`, `TextInput`, `Link`, `TouchableHighlight`, `AnimatedScrollView` (`src/tw/index.tsx`), `Image` (`src/tw/image.tsx`), `Animated.View` (`src/tw/animated.tsx`). Ver [`standar_ui.md`](./standar_ui.md) §2.

## Layout — `components/layout/`

- `app-header.tsx` (`AppHeader`) — **header compartido** de ambos roles. Marca "MarketWorks" a la izquierda; a la derecha mensajes + notificaciones (con **badge** de no leídos, de `useGlobal()`) + avatar que despliega un menú (Mi perfil / Cerrar sesión). Prop `basePath` (`"/professional" | "/client"`). Se renderiza en las **pantallas raíz de tab** de cada rol (dashboards); reemplaza las tabs de Mensajes/Perfil que se quitaron de la barra inferior.

## Auth — `components/auth/`

- `auth-screen.tsx` (`AuthScreen`) — **shell** de las pantallas de auth: header oscuro decorativo con la marca + tarjeta blanca redondeada (`rounded-t-[2.5rem]`) con el contenido. Login y los 3 flujos de registro lo usan → look idéntico. `StatusBar style="light"`. Prop: `children`.
- `auth-brand.tsx` (`AuthBrand`) — marca (mark `Sparkles` + wordmark). Props: `tone` (`light`/`dark`), `layout` (`row`/`stack`), `size` (`md`/`lg`).
- `client-register-form.tsx`, `professional-register-form.tsx` — formularios con react-hook-form (`Controller`) + `TextField`/`Combobox`; el profesional captura oficio, idiomas, emergencias, etc. Ambos usan `AuthScreen`.
- `location-field.tsx` — captura de **ubicación GPS** con `expo-location` (modal de consentimiento + `getCurrentPositionAsync`). Devuelve `LatLng`. Funciona en Expo Go.

## Cliente — `components/client/`

- `client-dashboard.tsx` — panel del cliente (renderizado por `app/client/dashboard.tsx`). Monta `AppHeader basePath="/client"` y una sección horizontal **"Reservas de hoy"** (scroll horizontal + "Ver todas").
- `explore/` (módulo con descomposición): `use-explore-filters.ts` (lógica + queries + debounce), `explore-filters.tsx` (panel), `professional-card.tsx` (card, para `FlatList`), `types.ts` (interfaces).

## Profesional — `components/professional/`

- `services-manager.tsx` + `use-services.ts` (toggle activar/desactivar servicio con `Switch` y **UI optimista** de Apollo — `optimisticResponse` + `update`), `service-form.tsx` + `use-service-form.ts`, `service-attributes-form.tsx` (formulario dinámico por oficio).
- `bookings-manager.tsx` + `use-bookings.ts`, `booking-detail.tsx` + `use-booking-detail.ts` (con mapa).
- `schedule-editor.tsx` (horarios con `TIME_OPTIONS`), `subscription-manager.tsx` + `use-subscription.ts` (Stripe vía `expo-web-browser`), `verification-premium-card.tsx`.

## Perfil — `components/profile/`

- `info-form.tsx` + `use-info-form.ts` (edita datos; foto con `expo-image-picker`, ubicación con `expo-location`), `account-summary.tsx`, `profile-header.tsx`.
- `coverage-manager.tsx` + `use-coverage.ts`, `coverage-map.tsx` (**`react-native-maps`**, requiere dev build), `profile-coverage.tsx`.
- `documents-manager.tsx` (`expo-document-picker` + `uploadFile`), `profile-documents.tsx`, `verification-manager.tsx`, `profile-verification.tsx`, `profile-info.tsx`.

## Otros módulos

- **`dashboard/`**: `dashboard-view.tsx` + `use-dashboard.ts` (panel del profesional, renderizado por `app/professional/dashboard.tsx`). Monta `AppHeader basePath="/professional"`, sección horizontal **"Trabajos de hoy"** ("Ver todas") y **pull-to-refresh** (`RefreshControl`).
- **`analytics/`**: `analytics-view.tsx` + `use-analytics.ts` (`react-native-gifted-charts`: `PieChart`/`BarChart`/`LineChart`).
- **`messages/`**: `conversations-list.tsx` (lista de conversaciones), `chat-thread.tsx` (chat realtime con `socket.io-client`, ofertas, adjuntos con `expo-document-picker`).
- **`notifications/`**: `notifications-view.tsx`.
