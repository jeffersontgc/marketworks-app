# Estándares de código (marketworks-app)

Reglas de codificación de la app móvil. Mantienen las mismas convenciones que la web (`marketworks-fe/docs/standards.md`), adaptadas a Expo Router / React Native.

---

## 1. Pantallas (`src/app/**`) — rutas delgadas

- **Declaración:** función (arrow o `default function`) tipada. `import React` explícito cuando se usen hooks de React.
- **Orden de hooks:** `useState → useEffect → useMemo → useCallback → useRef`.
- **Estado tipado explícito:** siempre `React.useState<Tipo>(inicial)` y `React.useRef<Tipo>(inicial)` — nunca `import { useState }` ni el tipo inferido (`const [x, setX] = useState(9)` ❌ → `React.useState<number>(9)` ✅). Se corrige al tocar cada archivo.
- **Regla de ruta delgada:** un archivo en `app/**` debe **solo importar y renderizar** un componente de `components/<módulo>/` (más, a lo sumo, el `SafeAreaView`/guard). **Cero lógica de negocio, cero `gql`, cero helpers en `app/`.**

```tsx
// src/app/professional/analytics.tsx  (ruta delgada ideal)
import AnalyticsView from "@/components/analytics/analytics-view";
export default function AnalyticsScreen() {
  return <AnalyticsView />;
}
```

> Algunas pantallas simples y estables (login, register chooser, dashboards ya escritos) tienen su markup inline; al **crecer** (> 300–400 líneas o mezcla lógica + presentación) se extraen a un módulo (§4).

### Layouts (`_layout.tsx`)

- El `_layout.tsx` de cada grupo de rol monta el **guard + navegación** (`Tabs`/`Stack`). Es el equivalente al middleware de la web. Ver [`routing.md`](./routing.md).

---

## 2. Estructura de componentes

Los componentes **no** viven en `app/` (que es solo rutas), sino en **`src/components/<módulo>/`**, organizados por dominio:

```
src/components/
├── ui/            ← sistema de diseño (Button, TextField, Combobox, Modal, Loader, StatusBadge, Check, Switch)
├── auth/          ← client-register-form, professional-register-form, location-field
├── client/        ← explore/ (filtros, card, use-explore-filters, types)
├── professional/  ← services-manager, bookings-manager, booking-detail, service-form, service-attributes-form, schedule-editor, subscription-manager, verification-premium-card + use-*.ts
├── profile/       ← info-form, coverage-manager, coverage-map, documents-manager, verification-manager, profile-* + use-*.ts
├── dashboard/     ← dashboard-view + use-dashboard
├── analytics/     ← analytics-view + use-analytics
├── messages/      ← chat-thread, conversations-list
└── notifications/ ← notifications-view
```

- Nombres de archivo en **kebab-case** (`professional-register-form.tsx`, `use-explore-filters.ts`).
- Imports desde el alias **`@/`** (mapeado a `src/`).

---

## 3. Helpers, datos y hooks

- **Helpers reutilizables → `utils/utils.ts`** (formateo, cálculos, transformaciones), tipados con un tipo mínimo propio (ej. `formatPrice(s: PriceInfo)`). No declares helpers genéricos dentro de componentes ni en rutas.
- **Datos/constantes estáticos → `utils/data.ts`** (`LANGUAGES`, `SERVICE_PRICE_TYPES`, `WEEK_DAYS`, `TIME_OPTIONS`, `DEFAULT_SCHEDULE`, `DOCUMENT_TYPES`, `REPORT_REASONS`, `BOOKING_STATUS_FILTERS`, `PROFILE_TABS`, `PRO_HIGHLIGHTS`, `PLAN_COMPARISON`, …). **Nada de catálogos ni datos en rutas.**
- **Documentos GraphQL → `utils/querys.ts`** en `UPPER_SNAKE_CASE`, agrupados por módulo con comentarios de sección. Ver [`data.md`](./data.md).
- **Hooks genéricos → `hook/`** (default export), ej. `hook/useDebounce.ts`. **Hooks de un módulo → junto al módulo** como `components/<módulo>/use-*.ts` (`use-explore-filters`, `use-services`, `use-bookings`, `use-booking-detail`, `use-service-form`, `use-subscription`, `use-coverage`, `use-info-form`, `use-analytics`, `use-dashboard`).

---

## 4. Descomposición de vistas (orquestador + hook + presentación)

Cuando una vista crece, se divide en un módulo con responsabilidades separadas:

```
components/client/explore/
├── types.ts               ← interfaces compartidas del módulo
├── use-explore-filters.ts ← HOOK con toda la lógica (estado, queries, derivados, debounce)
├── group.ts               ← helper puro (groupByProfessional) reusado por varias vistas
├── explore-filters.tsx    ← presentación (panel de filtros)
├── professional-card.tsx  ← presentación (card de resultado, para FlatList)
└── (secciones home)       ← category-access, top-rated-pros, popular-services, pro-mini-card, nearby/ (mapa)…
```

> La lógica de filtros la consume `search-view.tsx` (búsqueda avanzada); el descubrimiento (`explore-view.tsx`) solo compone secciones que navegan a la búsqueda. Cada sección se auto-abastece con su propia query.

Reglas:
- **La lógica vive en un hook `use-*.ts`** que expone una API tipada (estado, setters de alto nivel, datos derivados).
- **El orquestador** (o la ruta delgada) consume el hook y compone subcomponentes; no contiene lógica de negocio.
- **Subcomponentes de presentación** reciben props tipadas; no consultan datos por su cuenta. Los items de `FlatList` se memoizan (`React.memo`).
- Cada archivo: **una sola razón para cambiar.**

---

## 5. Estado de carga (loading) — estándar único

- **Siempre `components/ui/loader.tsx`** (`<Loader />`). **No crear `ActivityIndicator` ad-hoc.** Centrado por defecto; dale espacio con `className` (`flex-1`, `min-h-[240px]`).
- Variantes: `size` (`sm`/`md`/`lg`), `inline` (spinner + texto en línea), `label` (`""` lo oculta).
- Patrón carga + refetch: mantené datos previos visibles; `Loader` completo solo cuando `loading && data.length === 0`.

---

## 6. Datos, Apollo y filtros

- **`fetchPolicy: "cache-and-network"`** para datos cambiantes (listas, detalles, dashboards, documentos). **`"cache-first"`** para catálogos estáticos (oficios, ciudades, atributos). **`"network-only"`** para `me` (en `context/auth.tsx`).
- **El backend hace TODO el filtrado/matching.** El front arma variables y las envía; no filtrar listas grandes en el cliente.
  - Inputs de texto (búsqueda, precios) → **`useDebounce` (300ms)**.
  - Toggles/checkboxes/selects → se aplican al instante.
- **Enums/tipos** se importan de `@/graphql/enums` y `@/graphql/types` (espejo del backend; se reemplazarán por codegen en Fase 5, ver [`data.md`](./data.md)). Para campos/operaciones nuevas basta `gql` inline en `querys.ts`.
- El backend debe **reiniciarse** para exponer operaciones nuevas.

---

## 7. Reglas específicas de React Native (obligatorias)

- **Elementos con `className` desde `@/tw`** (nunca `react-native` crudo). Ver [`standar_ui.md`](./standar_ui.md) §2.
- **`SafeAreaView`** (de `react-native-safe-area-context`) en cada pantalla; `KeyboardAwareScrollView` en pantallas con inputs.
- **`FlatList`** para toda colección larga; nunca `.map()` en `ScrollView` para listas grandes.
- Íconos `lucide-react-native` con `color`/`size` por prop.
- react-hook-form vía **`Controller`** (RN no reenvía `ref` como la web).

---

## 8. Verificación (antes de cerrar un cambio)

Desde `marketworks-app/`:

```bash
yarn install            # gestor del proyecto: yarn (único lockfile: yarn.lock; EAS también lo usa)
npx tsc --noEmit        # debe quedar limpio (usa tsconfig.check.json si aplica)
yarn lint               # = expo lint (config en eslint.config.js, eslint-config-expo)
npx expo start -c       # corre en Expo Go / dev build sin warnings de RN
```

- Módulos nativos (mapas, gráficos con degradado) requieren **dev build** o APK, no corren en Expo Go — ver [`architecture.md`](./architecture.md).

---

## 9. Reglas de dominio (negocio)

Idénticas a la web (detalle en [`domain.md`](./domain.md)):

- **Solo el CLIENTE agenda/crea reservas.** El profesional solo gestiona estados.
- Al contratar: cliente elige **fecha** + **dirección guardada**.
- **Contacto deduplicado:** una conversación abierta por (cliente, profesional, servicio) hasta completar/cancelar; re-contactar solo redirige.
- **Estados** `PENDING → ACCEPTED → ON_THE_WAY → IN_PROGRESS → COMPLETED` (o `CANCELLED`); **`StatusBadge` único y compartido**.
- **PIN** lo muestra el cliente (`ACCEPTED`/`ON_THE_WAY`).
- **Ubicación/mapa = solo profesional** (el detalle de reserva del cliente no muestra dirección/mapa).
- **Verificado** (`Check`) solo si verificado, en coral.
- **Labels de atributos** en 3ª persona/usted.
