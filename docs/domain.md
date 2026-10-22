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
- **Solo el cliente lo recibe**: el backend devuelve `startPin = null` a cualquier otro (incluido el profesional de la reserva). Se genera al aceptar, tanto desde una oferta del chat como desde el botón "Aceptar" del profesional.

## Cancelación

- Cualquiera de las partes cancela en `PENDING` / `ACCEPTED` / `ON_THE_WAY` (no un trabajo en progreso ni terminado; lo valida el backend por rol).
- El cliente **elige un motivo** (`CANCELLATION_REASONS`) y puede dejar una nota; la contraparte los ve en el detalle y en la notificación. Se guarda quién y cuándo canceló.
- En reservas completadas o canceladas, **"Volver a contratar"** abre el detalle del servicio.

## Ubicación / mapa = solo profesional

- El **cliente NO ve dirección, ni mapa, ni "cómo llegar" en ninguna vista de reservas** (lista, detalle ni panel). Eso es navegación para el profesional, que es quien se desplaza.
- El mapa (`react-native-maps`) aparece en el detalle del **profesional** (`components/professional/booking-detail.tsx`) y en la gestión de cobertura (`components/profile/coverage-map.tsx`). **Requiere dev build / APK** (no corre en Expo Go).
- La **captura de ubicación GPS** (registro y perfil) sí usa `expo-location` y funciona en Expo Go.

## Ciudad / municipio del usuario

- **Departamento (ciudad) + municipio son obligatorios al registrarse** (cliente y profesional), junto con la ubicación GPS. Quedan guardados en el usuario (`user.city` / `user.municipality`).
- El **cliente** puede editar su ciudad, municipio y foto en "Mi perfil" (`client-profile-info.tsx`); el **profesional** en su perfil (`info-form.tsx`).
- **"Cerca de usted"** (Explorar home) es un mapa por **distancia** desde el GPS del cliente (si no da permiso: su dirección predeterminada; si no tiene: el centro de su ciudad). Los pines usan una ubicación aproximada (~550 m) del profesional, nunca la exacta.

## Foto de servicio

- Un servicio tiene un banner **opcional** (`photo`, subido con `expo-image-picker` + `uploadFile`). Cuando falta, la UI muestra un **placeholder** con la marca "MarketWorks" (`components/ui/service-photo.tsx`), nunca un espacio vacío.

## Reportar

- **Reportar** al profesional está disponible desde el detalle de reserva (mutación `CREATE_USER_REPORT`; motivos en `REPORT_REASONS` de `utils/data.ts`: estafa, no se presentó, mal comportamiento, trabajo deficiente, otro).

## Verificado

- El sello de verificación (`components/ui/check.tsx`, `Check`) se muestra **solo cuando el usuario está verificado** (`verified`), en color de marca **coral**. Si `verified` es falsy, devuelve `null`.
- `VerificationStatus`: `UNVERIFIED` / `PENDING` / `VERIFIED` / `REJECTED`.
- El admin resuelve con `resolveVerification(userUuid, approve)` (o cambiando `isVerified` desde el panel) → el profesional recibe **notificación** del resultado (in-app + push).

## Promociones (descuento temporal por servicio)

- El profesional habilita una promo en su servicio: `promoEnabled` + `promoPrice` (< precio base) + `promoStartAt`/`promoEndAt`. **La vigencia la decide el servidor** (`promoActive`/`effectivePrice` son ResolveFields con hora del server) — nunca el reloj del dispositivo.
- Al **activar** una promo se dispara un fan-out por lotes (BullMQ) que notifica (in-app + push) a quienes **guardaron ese servicio en favoritos** (respeta `allow_promos`). Idempotente por promo: `promo_notified_at` evita reenvíos al apagar/encender la misma promo.
- Tab **Promociones** del cliente: `promoServices` paginado — **Pro primero**, luego mayor % de descuento.
- El badge `-X%` y el precio tachado se muestran solo si `promoActive` (server).

## Favoritos

- El cliente guarda **servicios y profesionales** (corazón: contorno → **relleno rojo**; posición **superior derecha** en cards con foto). Tabla `user_favorites` (uno u otro id por fila, únicos por par).
- Fuente única en el front: hook `useFavorites` (una query `myFavoriteUuids` compartida por caché + toggles optimistas) — **no** duplicar queries/mutations por card.
- Pantalla **"Mis favoritos"** (perfil del cliente): pestañas Servicios | Profesionales, paginadas 10/pág. Carrusel "Sus favoritos" en el dashboard del cliente.
- Los favoritos **pesan en el ranking de Populares**: `findPopular` ordena por `reservas + 0.5 × favoritos`.
- Guardar un servicio suscribe al cliente a la **notificación de promo** de ese servicio (aunque no siga al pro).

## Vistas (métricas de perfil/servicio)

- Cada vista del **perfil** de un profesional o del **detalle de un servicio** se registra (`registerView`) de forma silenciosa y desnormalizada (quién, foto, ciudad, cuándo, contador por espectador). **Auto-vistas no cuentan.**
- **Conteos** (perfil + por servicio): todos los planes. **"Quién te vio"** (lista con identidad, general y por servicio): beneficio **Pro** (gate en la app).

## Notificaciones (in-app + push)

- Canal unificado `notifyUser` (backend): guarda la notificación in-app **y** envía push Expo en la misma llamada, respetando las **preferencias** del usuario (`user_notification_settings`: mensajes, reseñas, servicios, promos — pantalla "Notificaciones" en el perfil de ambos roles).
- Eventos cubiertos: ciclo de reserva (solicitud→pro, aceptada/en camino/finalizada→cliente, cancelada→**contraparte** vía `actorUuid`), mensajes y ofertas del chat, respuesta a oferta, reseñas, verificación, hitos de trabajos (1/5/10/25/50/100…), y suscripción (pago fallido / vencida / **por vencer**).
- **Jobs diferidos** (BullMQ + Redis, sobreviven reinicios, `jobId` idempotente, re-verifican estado al ejecutarse): recordatorio de cita (24h antes, a ambos, TZ `America/Managua`), nudge de solicitud pendiente (3h), recordatorio de calificar (24h), recordatorio de renovación Pro (3 días antes).
- Push: token Expo por usuario (`registerPushToken`, requiere build con `expo-notifications` + FCM/`google-services.json`). **Tocar la push navega** al destino (reserva/chat/servicio) — `usePushRedirect`.
- Fan-outs masivos (promos a favoritos) van **por lotes** (500/lote BD, 100/lote push) en la cola `notifications` — nunca en el request.

## Soporte al cliente

- Pantalla **"Soporte"** en el perfil de **ambos roles** (`components/profile/support-view.tsx`, compartida): FAQs en acordeón (vienen de la BD, filtradas por audiencia ALL/CLIENT/PROFESSIONAL y editables desde el console), botón **"Contactar a soporte"** (título + categoría + motivo → `createSupportTicket`) y **"Mis solicitudes"** con chips de estado.
- Cada ticket abre (con la primera respuesta del agente) una **conversación tipo SUPPORT**: chat normal del app **sin reserva asociada** (`conversations.bookingId` es nullable; `type` distingue SERVICE/SUPPORT). En la lista de mensajes se marca con el badge "Soporte".
- **Prioridad Pro real**: la cola de agentes ordena `isPro DESC, createdAt ASC`. El `isPro` se **congela al crear el ticket** (consulta SQL a suscripciones), no depende del estado posterior.
- Estados del ticket: OPEN → IN_PROGRESS → RESOLVED → CLOSED (timeline movible por el agente; RESOLVED notifica al usuario y le pide **calificar 1–5**; la calificación cierra el ticket). Las conversaciones de soporte quedan como **respaldo permanente** (no se borran).
- Herramientas del equipo: **panel de agentes** `marketworks-fe/apps/support` (puerto 3003, login solo rol SUPPORT/ADMIN: cola con filtros, detalle con timeline + chat con poll, asignarse, resolver) y **console** (puerto 3002, solo ADMIN: tickets globales + métricas — incluida primera respuesta promedio —, CRUD de agentes con suspensión, CRUD de FAQs).

## Atributos especializados por oficio

- Motor de atributos por oficio (backend) que alimenta el **formulario dinámico** de creación de servicio (`components/professional/service-attributes-form.tsx`, vía `WORK_ATTRIBUTES`) y los **filtros facetados** del cliente (`components/client/explore/`).
- **Voz de los labels: 3ª persona / usted.** El mismo `label` se usa en el formulario del profesional **y** como título en el detalle que ve el cliente. Por eso van en 3ª persona ("Tamaños que maneja", "¿Atiende a domicilio?", "¿Qué trabajos realiza?"), **nunca en "vos"** ("manejás", "atendés"). Los labels vienen del backend; no reescribirlos.

## Suscripción (plan Pro)

- `hasActiveSubscription` es `true` si `subscription.status ∈ {ACTIVE, TRIALING}` (`useProfessional()` — antes en `useAuth`).
- **Sin tope de trabajos en ningún plan** (decisión de producto). Pro agrega: **aparece primero** (búsqueda y tab Promociones), **cobertura ilimitada + nacional** (enforced en backend), **verificación**, **estadísticas completas**, **"quién te vio"** y **"guardaron sus servicios"**. Ver `docs/modelo-de-negocio.md` (fuente de verdad, con estado Live/Parcial por feature).
- El checkout/portal de Stripe se abre con `expo-web-browser` (`CREATE_CHECKOUT_SESSION` / `CREATE_CUSTOMER_PORTAL`). Dunning por notificación: pago fallido, vencida y recordatorio **antes** de renovar.

## Copy y moneda

- Tratamiento formal de **"usted"** en toda la interfaz (se migró el voseo); los labels de atributos van en **3ª persona / usted**.
- Sin cifras inventadas de usuarios/ventas; diferenciadores verificables ("0 comisiones", "trabajos ilimitados").
- Precios en córdobas: `formatPrice` / `formatCordoba` (`utils/utils.ts`) formatean `NIO` como `C$`; "A convenir" (`NEGOTIABLE_PRICE`) o sin precio base se muestra como texto.
