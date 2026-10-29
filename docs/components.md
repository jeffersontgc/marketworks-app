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
| `ServicePhoto`| `service-photo.tsx`| `uri?`, `height?`, `fill?`, `className?`. Banner de servicio; si no hay `uri` muestra placeholder gris con la marca "MarketWorks". `fill` ocupa todo el contenedor padre. |
| `CenterModal` | `center-modal.tsx` | `open`, `onClose`, `children`. Modal centrado con backdrop oscuro y scroll interno (para contenido que no debe mover la página). |
| `FormSection` | `form-section.tsx` | `icon` (Lucide), `title`, `children`. Tarjeta de sección con chip de ícono coral (agrupa campos de formularios). |
| `ErrorState`  | `error-state.tsx`  | `message`, `onRetry?`, `compact?`, `className?`. Estado de error de carga de datos (contraparte de `Loader`): ícono + mensaje + "Reintentar". El feedback de acciones sigue siendo `useToast`. |
| `ListFooter`  | `list-footer.tsx`  | `loadingMore?`, `end?`, `endLabel?`. Pie de listas con scroll infinito. |
| `StarRating`  | `star-rating.tsx`  | `rating`, `size?`, `onChange?`. Estrellas coral de solo lectura; con `onChange` es el selector de calificación (accesible como radios). |
| `PhotoHero`   | `photo-hero.tsx`   | `photo?`, `onBack`, `rightAction?`. Cabecera de detalle: foto (o placeholder) con desvanecido + volver + acción opcional (p. ej. favorito). |

> `Button` suma la variante **`destructive`** (rojo) para confirmar acciones irreversibles; la CTA segura ("Mantener…") va como `primary`.

> No existe `Scroller` (era OverlayScrollbars en la web); en RN se usa `ScrollView`/`FlatList` directo.

## Wrappers de estilo — `components/../tw/`

No son componentes de UI de negocio, pero **todo `className` pasa por acá**: `View`, `Text`, `Pressable`, `ScrollView`, `TextInput`, `Link`, `TouchableHighlight`, `AnimatedScrollView` (`src/tw/index.tsx`), `Image` (`src/tw/image.tsx`), `Animated.View` (`src/tw/animated.tsx`). Ver [`standar_ui.md`](./standar_ui.md) §2.

## Layout — `components/layout/`

- `app-header.tsx` (`AppHeader`) — **header compartido** de ambos roles. Marca "MarketWorks" a la izquierda; a la derecha mensajes + notificaciones (con **badge** de no leídos, de `useGlobal()`) + avatar que despliega un menú (Mi perfil / Cerrar sesión). Prop `basePath` (`"/professional" | "/client"`). Se renderiza en las **pantallas raíz de tab** de cada rol (dashboards); reemplaza las tabs de Mensajes/Perfil que se quitaron de la barra inferior.

## Auth — `components/auth/`

- `auth-screen.tsx` (`AuthScreen`) — **shell** de las pantallas de auth: header oscuro decorativo con la marca + tarjeta blanca redondeada (`rounded-t-[2.5rem]`) con el contenido. Login y los 3 flujos de registro lo usan → look idéntico. `StatusBar style="light"`. Prop: `children`.
- `auth-brand.tsx` (`AuthBrand`) — marca (mark `Sparkles` + wordmark). Props: `tone` (`light`/`dark`), `layout` (`row`/`stack`), `size` (`md`/`lg`).
- `client-register-form.tsx`, `professional-register-form.tsx` — formularios con react-hook-form (`Controller`) + `TextField`/`Combobox`; el profesional captura oficio, idiomas, emergencias, etc. Ambos exigen **departamento + municipio + ubicación** (obligatorios). Usan `AuthScreen`.
- `location-field.tsx` — captura de **ubicación GPS** con `expo-location` (modal de consentimiento + `getCurrentPositionAsync`). Devuelve `LatLng`. Funciona en Expo Go.
- `region-fields.tsx` (`RegionFields`) — dos `Combobox` **Departamento + Municipio** (municipio depende de la ciudad; usa `CITIES`/`MUNICIPALITIES`). Reusado por ambos forms de registro.

## Cliente — `components/client/`

- `client-dashboard.tsx` + `use-client-dashboard.ts` — panel del cliente (`app/client/dashboard.tsx`). `AppHeader basePath="/client"` + sección horizontal **"Reservas de hoy"** ("Ver todas").
- **Explorar (2 vistas separadas):**
  - `explore-view.tsx` — **descubrimiento** (`explore/index.tsx`). Sin estado de filtros: buscador, banner y secciones que navegan a la búsqueda. Monta `NearbyExplorer` (propuesta B: mapa a pantalla completa) y le pasa como pie de la hoja `ExploreBanner`, `CategoryAccess`, `TopRatedPros` y `PopularServices`.
  - `search-view.tsx` — **búsqueda avanzada** (`explore/search.tsx`). Recibe params `q`/`work`, usa `useExploreFilters`, muestra filtros + chips + lista de resultados (`ProfessionalCard`).
- `service-detail-view.tsx` — orquestador del detalle de un servicio. Su módulo vive en `service-detail/`: `use-service-detail.ts` (datos + derivados), `use-contact-professional.ts` (modal, dirección, fecha **y hora**, mutación), `service-detail.helpers.ts` (helpers puros), `types.ts` y la presentación (`service-hero`, `professional-summary-card`, `service-detail-tabs`, `service-info-tab`, `service-reviews-tab`, `service-cta-bar`, `contact-request-modal`). "Volver" usa `useGoBack` (historial real, con respaldo a Explorar).
- `professional-profile-view.tsx` + `use-professional-profile.ts` — perfil público del profesional.
- **Promociones:** `promotions-view.tsx` (propuesta B de `design/promociones-propuestas.html` + el % sobre la foto de la A) y su módulo `promotions/`: `use-promotions.ts` (`NEARBY_PROMOTIONS` + `FAVORITE_PROMOTIONS`, mismo punto que Explorar), `promotions-tabs.tsx` (Cerca de usted / Mis favoritos con contador), `best-promotion-card.tsx` (mejor oferta), `promotion-card.tsx`, `discount-badge.tsx`, `promo-ends-label.tsx`, `promotions-empty-state.tsx`, `promotions.helpers.ts`. La ubicación se cambia con `explore/nearby/origin-pill.tsx` + `origin-picker.tsx`.
- **Reservas:** `bookings-manager.tsx` (lista) y `booking-detail.tsx` (detalle, sin mapa ni dirección) son orquestadores; su módulo vive en `bookings/`:
  - Lista: `use-client-bookings.ts` (paginada, filtrada y ordenada en el backend + `myBookingCounts`), `booking-card.tsx` (memo; propuesta A de `design/reservas-propuestas.html`: `booking-date-block.tsx` + `booking-card-action.tsx` con PIN / Calificar / calificación / motivo), `next-booking-card.tsx` ("Su próxima reserva" de la propuesta B, arriba en Todas y Activas), `bookings.helpers.ts` (próxima reserva, fechas relativas, pasos), `booking-filter-chips.tsx`, `bookings-empty-state.tsx`, `types.ts`.
  - Detalle (`bookings/detail/`): `use-client-booking-detail.ts` (datos), `use-cancel-booking.ts` (motivo + nota), `use-review-booking.ts`, `use-report-professional.ts`, `booking-detail.helpers.ts` y la presentación (propuesta B + C de `design/detalle-reserva-propuestas.html`): `booking-top-bar`, `booking-receipt-card` (recibo: profesional, fecha, hora, modalidad, total), `booking-shortcuts` (grilla de hasta 4 accesos según el estado), `booking-history` (historia con hora por paso y la acción del paso actual: PIN, tiempo en curso, Calificar, motivo de cancelación + Volver a contratar), `booking-description-card`, `booking-review-card`, `booking-footer-links` (Cancelar / Reportar), `booking-chat-bar` (fija mientras está activa) y los 3 modales. `use-auto-open-review.ts` abre la calificación si se entra con `?review=1`.
  - Tras cada mutación se refrescan `CLIENT_BOOKING_QUERIES_TO_REFRESH` (el tipo `Booking` no tiene `id`, Apollo no lo normaliza).
- **Perfil:** `client-profile.tsx` (el perfil compartido de `profile/account/` con los datos del cliente), `client-profile-info.tsx` (edita nombre, teléfono, **departamento, municipio, foto**), `client-addresses.tsx` (CRUD de direcciones con GPS) — todos sobre `use-client-profile.ts`.
- `explore/` (submódulo): `use-explore-filters.ts` (estado único de filtros; compone `use-filter-catalogs.ts` y `use-explore-results.ts`), `explore-filters.helpers.ts` (variables de la query + chips), `search-bar.tsx` (buscador compartido), `explore-section.tsx` (título + carrusel + error de cada sección), `explore-filters.tsx` (panel), `professional-card.tsx` (card de resultado), `types.ts`, `group.ts` (`groupByProfessional`), `category-chips.tsx`. **Secciones de descubrimiento:** `category-access.tsx` (oficios populares → `POPULAR_WORKS`), `top-rated-pros.tsx` (`TOP_RATED_PROFESSIONALS`), `popular-services.tsx` + `popular-service-card.tsx` (`POPULAR_SERVICES`), `pro-mini-card.tsx` (card compacta de mejor calificados), `explore-banner.tsx`. **`explore/nearby/`** (Explorar = propuesta B de `design/explore-propuestas.html`, maplibre v11): `nearby-explorer.tsx` (pantalla: mapa de fondo, buscador + chips flotantes, botón "ubicarme", hoja o vista Lista), `nearby-map.tsx` + `nearby-map-pin.tsx` (pines con punta; tocar dos veces abre el perfil), `nearby-search-bar.tsx` (abre la búsqueda + Mapa | Lista), `nearby-filter-chips.tsx`, `nearby-sheet.tsx` (hoja plegable: título, `radius-slider.tsx`, `trending-strip.tsx`, filas `nearby-pro-row.tsx` y las secciones al final), `nearby-list-view.tsx` + `nearby-list-card.tsx` (vista Lista con portada), `nearby-avatar.tsx`, `nearby-rating.tsx`, `nearby-empty-state.tsx`, `origin-picker.tsx`. Estado: `use-explore-origin.ts` (GPS → dirección → centro de la ciudad) y `use-nearby-professionals.ts` (`NEARBY_PROFESSIONALS`, radio, filtros, selección y centrado). Helpers en `nearby.helpers.ts`, tipos en `nearby.types.ts`.

## Profesional — `components/professional/`

- `services-manager.tsx` + `use-services.ts` (toggle activar/desactivar servicio con `Switch` y **UI optimista** de Apollo — `optimisticResponse` + `update`), `service-form.tsx` + `use-service-form.ts`, `service-attributes-form.tsx` (formulario dinámico por oficio).
- `bookings-manager.tsx` + `use-bookings.ts`, `booking-detail.tsx` + `use-booking-detail.ts` (con mapa).
- `schedule-editor.tsx` (horarios con `TIME_OPTIONS`), `subscription-manager.tsx` + `use-subscription.ts` (Stripe vía `expo-web-browser`), `verification-premium-card.tsx`.

## Perfil — `components/profile/` (profesional)

- `info-form.tsx` + `use-info-form.ts` (edita datos del profesional; foto con `expo-image-picker`, ubicación con `expo-location`, oficio/ciudad/municipio con `Combobox`), `profile-info.tsx`.
- **Perfil compartido** (`profile/account/`, `design/perfil-propuesta.html`): `profile-screen.tsx` (título, tarjeta oscura, pendientes, grupos y Cerrar sesión) + `profile-hero.tsx`, `profile-completion-card.tsx`, `profile-menu-group.tsx`, `profile.types.ts`, `profile.helpers.ts`. Cada rol arma sus datos en `use-client-profile-data.ts` / `use-professional-profile-data.ts`; `professional-profile.tsx` y `client/client-profile.tsx` solo los conectan. `section-header.tsx` (encabezado de subpantalla).
- `coverage-manager.tsx` + `use-coverage.ts`, `coverage-map.tsx` (**`react-native-maps`**, requiere dev build), `profile-coverage.tsx`.
- `documents-manager.tsx` (`expo-document-picker` + `uploadFile`), `profile-documents.tsx`, `verification-manager.tsx`, `profile-verification.tsx`.

## Otros módulos

- **`dashboard/`**: `dashboard-view.tsx` + `use-dashboard.ts` (panel del profesional, renderizado por `app/professional/dashboard.tsx`). Monta `AppHeader basePath="/professional"`, sección horizontal **"Trabajos de hoy"** ("Ver todas") y **pull-to-refresh** (`RefreshControl`).
- **`analytics/`**: `analytics-view.tsx` + `use-analytics.ts` (`react-native-gifted-charts`: `PieChart`/`BarChart`/`LineChart`).
- **`messages/`**: `conversations-list.tsx` (lista: fecha relativa, "Cerrado", no leídos) y `chat-thread.tsx` (orquestador del hilo, rol-agnóstico). Módulo `messages/chat/`:
  - Lógica: `use-chat-socket.ts` (conexión, resincronización al reconectar, envío con ack, "escribiendo", ofertas en vivo, cierre), `use-chat-thread.ts` (query + mensajes optimistas con reintento + ofertas + adjuntos + leído agrupado), `chat.helpers.ts`, `chat.types.ts`.
  - Presentación: `chat-header` (contraparte, servicio, "escribiendo…"/"Conectando…", acceso a la reserva), `chat-day-separator`, `message-bubble` (enviando/enviado/leído/falló), `offer-card` (Aceptar · Contraofertar · Rechazar), `agreement-card` (**acuerdo cerrado**: monto, fecha, PIN del cliente, ver reserva), `chat-composer` (texto, **emojis**, adjuntos, propuesta prellenada al contraofertar), `emoji-panel` (catálogo en `CHAT_EMOJI_GROUPS`), `attachment-viewer`, `typing-indicator`, `chat-closed-banner`.
- **`notifications/`**: `notifications-view.tsx`.
