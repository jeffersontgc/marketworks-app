# Rutas y protección (Expo Router)

Routing file-based en `src/app/` (equivalente al App Router de la web, pero **sin middleware**: los guards viven en los `_layout.tsx` de cada grupo). El root layout (`src/app/_layout.tsx`) monta providers y un `Stack` con `headerShown: false`.

La app **no incluye** landing ni páginas de marketing (eso es solo web). Abre en el gate y, según sesión/rol, redirige a login o al dashboard del rol.

## Gate raíz

| Ruta | Archivo | Rol |
| ---- | ------- | --- |
| `/` | `app/index.tsx` | Decide destino: `loading` → marca + spinner (fondo oscuro); **sin `user` → `/welcome`**; según `role.value` → `/professional/dashboard` o `/client/dashboard`. |
| `/showcase` | `app/showcase.tsx` | Pantalla de muestra de componentes (dev). |

## Auth — grupo `(auth)`

| Ruta | Archivo |
| ---- | ------- |
| `/welcome` | `app/(auth)/welcome.tsx` (bienvenida: fondo oscuro + marca + botones **Iniciar sesión** / **Crear cuenta**) |
| `/login` | `app/(auth)/login.tsx` (rediseñado: "Recordarme", "¿Olvidó su contraseña?", **Continuar con Google**) |
| `/forgot-password` | `app/(auth)/forgot-password.tsx` (reset en 2 pasos: correo → código + nueva contraseña) |
| `/register` | `app/(auth)/register/index.tsx` (selector: cliente / profesional) |
| `/register/client` | `app/(auth)/register/client.tsx` |
| `/register/professional` | `app/(auth)/register/professional.tsx` |

> El grupo `(auth)` no altera la URL (los paréntesis son solo agrupación). No tiene guard: si ya hay sesión, el gate raíz ya redirige al dashboard. El login y los 3 flujos de registro comparten el shell `AuthScreen`; `welcome`/`forgot-password` no lo usan (ver [`components.md`](./components.md)).

## Cliente — `client/` (Tabs, rol CLIENT)

Guard + navegación en `app/client/_layout.tsx`: `loading` → `Loader`; sin `user` → `<Redirect href="/login" />`; si `role === PROFESSIONAL` → `<Redirect href="/professional/dashboard" />`. Monta `ClientProvider` (contexto del cliente) y registra el token push + la navegación al tocar una push (`usePushToken` / `usePushRedirect`). Navegación primaria = **`Tabs`** (activo coral `#ff6a4c`, inactivo `#1e1b2e66`, sin ripple): **Inicio, Explorar, Promos, Reservas**. Mensajes y Perfil se quitaron de la barra: se acceden desde el `AppHeader`.

| Tab / Ruta | Archivo | Visible en tab bar |
| ---------- | ------- | ------------------ |
| `dashboard` (Inicio) | `client/dashboard.tsx` | ✅ |
| `explore` (Explorar) | `client/explore/index.tsx` (descubrimiento) · `search.tsx` (búsqueda avanzada + filtros) · `[uuid].tsx` (detalle servicio) + `_layout.tsx` (Stack) | ✅ |
| `promotions` (Promos) | `client/promotions.tsx` (servicios con descuento vigente, Pro primero, 10/pág) | ✅ |
| `bookings` (Reservas) | `client/bookings/index.tsx` · `[uuid].tsx` (detalle, sin mapa) + `_layout.tsx` | ✅ |
| `messages` (Mensajes) | `client/messages/index.tsx` · `[uuid].tsx` (chat) + `_layout.tsx` | ❌ `href: null` (desde header; barra oculta en el hilo de chat) |
| `profile` (Perfil) | `client/profile/index.tsx` (menú) · `info.tsx` (editar datos: nombre, teléfono, **departamento, municipio, foto**) · `addresses.tsx` (direcciones) · `favorites.tsx` (**Mis favoritos**: tabs Servicios/Profesionales) · `notification-settings.tsx` (preferencias de notificación) · `support.tsx` (**Soporte**: FAQs + contactar + mis solicitudes) + `_layout.tsx` | ❌ `href: null` (desde header) |
| `notifications` | `client/notifications.tsx` | ❌ `href: null` (desde header) |
| `professional/[uuid]` | `client/professional/[uuid].tsx` (perfil público del profesional) + `_layout.tsx` | ❌ `href: null` |

## Profesional — `professional/` (Tabs, rol PROFESSIONAL)

Guard en `app/professional/_layout.tsx`: `loading` → `Loader`; sin `user` → `/login`; si `role !== PROFESSIONAL` → `/client/dashboard`. Monta `ProfessionalProvider` (contexto del profesional) y registra push token + navegación de push. Tabs: **Inicio, Servicios, Reservas, Estadísticas**. Mensajes y Perfil se quitaron de la barra: se acceden desde el `AppHeader`.

| Tab / Ruta | Archivo | Visible en tab bar |
| ---------- | ------- | ------------------ |
| `dashboard` (Inicio) | `professional/dashboard.tsx` | ✅ |
| `services` (Servicios) | `professional/services/index.tsx` · `form.tsx` + `_layout.tsx` | ✅ |
| `bookings` (Reservas) | `professional/bookings/index.tsx` · `[uuid].tsx` (con mapa) + `_layout.tsx` | ✅ |
| `analytics` (Estadísticas) | `professional/analytics.tsx` → `components/professional/analytics/` | ✅ |
| `messages` (Mensajes) | `professional/messages/index.tsx` · `[uuid].tsx` (chat) + `_layout.tsx` | ❌ `href: null` (desde header; barra oculta en el hilo de chat) |
| `profile` (Perfil) | `professional/profile/index.tsx` · `info.tsx` (editar perfil) · `coverage.tsx` (mapa) · `documents.tsx` · `verification.tsx` · `notification-settings.tsx` (preferencias) · `support.tsx` (**Soporte**: FAQs + contactar + mis solicitudes) + `_layout.tsx` | ❌ `href: null` (desde header) |
| `viewers` | `professional/viewers.tsx` (**Quién te vio** — Pro; acepta `serviceUuid` para vistas por servicio) | ❌ `href: null` |
| `notifications` | `professional/notifications.tsx` | ❌ `href: null` (desde header) |
| `subscription` | `professional/subscription/index.tsx` · `success.tsx` · `cancel.tsx` + `_layout.tsx` | ❌ `href: null` |

Las rutas ocultas (`href: null`) siguen siendo navegables por código (`router.push`); solo no aparecen como pestaña.

## Patrón "ruta delgada → componente"

Cada archivo de ruta debe solo renderizar un componente de `components/<módulo>/` (más `SafeAreaView`/guard). La lógica y el markup viven en el módulo, no en `app/`. Ver [`standards.md`](./standards.md) §1.

## Navegación (API)

| Web (Next) | App (Expo Router) |
| ---------- | ----------------- |
| `next/link` | `<Link href>` (de `@/tw` para `className`) |
| `useRouter().push/replace` | `useRouter().push/replace` (`expo-router`) |
| `useParams` | `useLocalSearchParams<{ uuid: string }>()` |
| `redirect()` | `<Redirect href="…" />` o `router.replace` |
| middleware de roles | guard en el `_layout.tsx` del grupo |

`typedRoutes` está activado (`app.json`), así que las rutas tienen tipos. Rutas dinámicas (`router.push('/client/bookings/' + uuid)`) que TS no infiere se castean con `as never` cuando hace falta (patrón usado en `Button`/`auth`).
