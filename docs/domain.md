# Reglas de dominio (negocio)

Reglas funcionales que el código y la UI deben respetar. Son **idénticas a la web** (`marketworks-fe/docs/domain.md`); muchas tienen consecuencias directas en la UI de la app.

## Reservas y contacto

- **Solo el CLIENTE agenda/crea una reserva.** El profesional **nunca** agenda; solo gestiona el estado de las reservas que le llegan. No existe "crear reserva" del lado del profesional.
- Al **contratar/contactar**, el cliente elige **fecha** (con `@react-native-community/datetimepicker`) + una de sus **direcciones guardadas** (no direcciones tentativas).
- **Contacto deduplicado:** existe **una sola conversación abierta por (cliente, profesional, servicio)** hasta que la reserva esté completada/cancelada. Si el cliente vuelve a "Contactar", se **redirige** a la conversación existente (no se crea otra).

## Estados de reserva

`BookingStatus` (`src/graphql/enums.ts`): `PENDING` → `ACCEPTED` → `ON_THE_WAY` → `IN_PROGRESS` → `COMPLETED` (o `CANCELLED`).

- El **badge de estado es único y compartido**: `components/ui/status-badge.tsx` (`StatusBadge`). Mismo color y etiqueta en cliente y profesional. No declarar badges de estado locales.
- Etiquetas (de `META`/`STATUS_LABEL`): **Solicitada** (amber), **Aceptada** (blue), **En camino** (violet), **En progreso** (coral), **Completada** (emerald), **Cancelada** (red).

## PIN de inicio

- Lo muestra el **cliente** (en estados `ACCEPTED` / `ON_THE_WAY`) para dárselo al profesional cuando llega. En el dashboard del cliente se renderiza en un card coral con `KeyRound` (ver `app/client/dashboard.tsx`, `PIN_STATES`).

## Ubicación / mapa = solo profesional

- El detalle de reserva del **cliente NO muestra dirección, ni mapa, ni "cómo llegar"** (eso es navegación para el profesional, que es quien se desplaza).
- El mapa (`react-native-maps`) aparece en el detalle del **profesional** (`components/professional/booking-detail.tsx`) y en la gestión de cobertura (`components/profile/coverage-map.tsx`). **Requiere dev build / APK** (no corre en Expo Go).
- La **captura de ubicación GPS** (registro y perfil) sí usa `expo-location` y funciona en Expo Go.

## Ciudad / municipio del usuario

- **Departamento (ciudad) + municipio son obligatorios al registrarse** (cliente y profesional), junto con la ubicación GPS. Quedan guardados en el usuario (`user.city` / `user.municipality`).
- El **cliente** puede editar su ciudad, municipio y foto en "Mi perfil" (`client-profile-info.tsx`); el **profesional** en su perfil (`info-form.tsx`).
- **"Cerca de usted"** (Explorar home) filtra por la **ciudad** del cliente (`user.city.uuid`), no por distancia GPS.

## Foto de servicio

- Un servicio tiene un banner **opcional** (`photo`, subido con `expo-image-picker` + `uploadFile`). Cuando falta, la UI muestra un **placeholder** con la marca "MarketWorks" (`components/ui/service-photo.tsx`), nunca un espacio vacío.

## Reportar

- **Reportar** al profesional está disponible desde el detalle de reserva (mutación `CREATE_USER_REPORT`; motivos en `REPORT_REASONS` de `utils/data.ts`: estafa, no se presentó, mal comportamiento, trabajo deficiente, otro).

## Verificado

- El sello de verificación (`components/ui/check.tsx`, `Check`) se muestra **solo cuando el usuario está verificado** (`verified`), en color de marca **coral**. Si `verified` es falsy, devuelve `null`.
- `VerificationStatus`: `UNVERIFIED` / `PENDING` / `VERIFIED` / `REJECTED`.

## Atributos especializados por oficio

- Motor de atributos por oficio (backend) que alimenta el **formulario dinámico** de creación de servicio (`components/professional/service-attributes-form.tsx`, vía `WORK_ATTRIBUTES`) y los **filtros facetados** del cliente (`components/client/explore/`).
- **Voz de los labels: 3ª persona / usted.** El mismo `label` se usa en el formulario del profesional **y** como título en el detalle que ve el cliente. Por eso van en 3ª persona ("Tamaños que maneja", "¿Atiende a domicilio?", "¿Qué trabajos realiza?"), **nunca en "vos"** ("manejás", "atendés"). Los labels vienen del backend; no reescribirlos.

## Suscripción (plan Pro)

- `hasActiveSubscription` es `true` si `subscription.status ∈ {ACTIVE, TRIALING}` (`useProfessional()` — antes en `useAuth`).
- Free: tope de 3 trabajos/mes, posicionamiento normal, 0% comisión. Pro: trabajos ilimitados, aparece primero, estadísticas, soporte prioritario (`PRO_HIGHLIGHTS`, `PLAN_COMPARISON` en `utils/data.ts`).
- El checkout/portal de Stripe se abre con `expo-web-browser` (`CREATE_CHECKOUT_SESSION` / `CREATE_CUSTOMER_PORTAL`).

## Copy y moneda

- Tratamiento formal de **"usted"** en toda la interfaz (se migró el voseo); los labels de atributos van en **3ª persona / usted**.
- Sin cifras inventadas de usuarios/ventas; diferenciadores verificables ("0 comisiones", "trabajos ilimitados").
- Precios en córdobas: `formatPrice` / `formatCordoba` (`utils/utils.ts`) formatean `NIO` como `C$`; "A convenir" (`NEGOTIABLE_PRICE`) o sin precio base se muestra como texto.
