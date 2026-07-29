# Modelo de negocio — MarketWorks

Fuente de verdad de **qué es gratis y qué es Pro**, para producto, marketing y la
landing.

> ⚠️ **IMPORTANTE (leer antes de usar en la landing).** Este documento distingue
> lo que **YA está implementado y enforced en el código** de lo que es
> **intención de negocio pendiente de construir**. **La landing solo debe
> prometer lo marcado como ✅ Live.** Prometer lo ⏳ Pendiente = publicidad falsa
> (el usuario no lo recibe). Estado verificado contra el código (auditoría).

## 1. Resumen

MarketWorks es un **marketplace de servicios** de dos lados en Nicaragua que
conecta **clientes** con **profesionales verificados** (oficios).

- **Clientes**: uso **100% gratuito** (buscar, contactar, reservar, chatear,
  calificar, seguir profesionales, guardar favoritos). Nunca pagan por usar la app.
- **Profesionales**: modelo **freemium**. Plan **Básico (gratis)** y plan
  **Pro (suscripción)** que agrega herramientas de negocio.
- **Comisión por trabajo: 0%** en ambos planes. El ingreso del negocio proviene
  de la **suscripción Pro**, no de comisiones.

> Diferenciador clave real: **sin comisiones**. El profesional se queda con el
> 100% de lo que cobra.

## 2. Precio

| Plan | Precio | Cobro |
| ---- | ------ | ----- |
| Básico | **Gratis** | — |
| Pro | **C$360 / mes (≈ US$10)** | Suscripción vía Stripe · cancela cuando quiera |

Gancho: *"C$12 al día. Se paga solo con un trabajo extra al mes."*

> ⚠️ El "C$360" es **solo texto** en la app (`subscription-manager.tsx`). El
> monto real lo define el `priceId` de Stripe (`EXPO_PUBLIC_STRIPE_PRICE_ID`).
> **Sincronizar**: configurar el price de Stripe en **US$10/mes** (≈ C$360) —
> si difiere, el usuario pagará otro monto al del texto. No están atados en código.

## 3. Comparación Free vs Pro — con estado real

Leyenda: ✅ **Live** (implementado y enforced) · ⏳ **Pendiente** (prometido, aún
NO en código) · ⚠️ **Parcial** (solo bloqueo visual en la app, sin enforcement en
backend).

| Funcionalidad | Básico | Pro | Estado |
| ------------- | ------ | --- | ------ |
| Comisión por trabajo | 0% | 0% | ✅ Live |
| Perfil verificado (sello) | ✅ | ✅ | ✅ Live |
| **Solicitar verificación** | ❌ | ✅ | ✅ Live (requiere Pro) |
| Publicar servicios / chat / reservas / PIN | ✅ | ✅ | ✅ Live |
| **Promociones** (crear descuentos temporales en servicios) | ✅ | ✅ | ✅ Live (validación server-side de vigencia y precio) |
| **Promos destacadas** (tab Promociones: Pro aparece primero) | Normal | Primero | ✅ Live (`promoServices` rankea Pro primero) |
| **Zonas de cobertura** | 1 zona, sin nacional | Ilimitadas + nacional | ✅ Live (enforced en backend) |
| Dashboard de gestión | Reducido | Completo | ✅ Live (solo UI) |
| **Posicionamiento destacado** (búsqueda) | Normal | Aparece primero | ✅ Live (Pro rankea primero en búsqueda) |
| Notificaciones in-app + push (reservas, mensajes, reseñas, recordatorios) | ✅ | ✅ | ✅ Live |
| Vistas de perfil/servicios: **conteos** | ✅ | ✅ | ✅ Live |
| Vistas: **"quién te vio"** (nombre, foto, ciudad, por servicio) | ❌ | ✅ | ✅ Live (guard Pro en backend) |
| Estadísticas / Analytics (completas, ver §4) | ❌ | ✅ | ✅ Live (guard Pro en backend) |
| Métrica **"Guardaron sus servicios"** (favoritos) | ❌ | ✅ | ✅ Live (dentro de Estadísticas Pro, con guard) |
| Trabajos (volumen) | Ilimitados | Ilimitados | ✅ Sin tope (decidido: no limitar volumen) |
| Soporte | Estándar | **Prioritario** (primero en la cola) | ✅ Live (cola Pro-first en backend + panel de agentes) |

## 4. Detalle por estado

### ✅ Live — se puede prometer en la landing

- **0% de comisión** (ambos planes).
- **Verificación solo con Pro**: solicitar verificación requiere Pro activo
  (`verification-manager.tsx`). El sello se muestra a quien esté verificado. El
  resultado (aprobada/rechazada) **notifica** al profesional (in-app + push).
- **Cobertura ampliada (Pro)** — enforcement real en servidor: Básico define
  **1 zona** y sin nacional; Pro ilimitadas + nacional (`users.service.ts`).
- **Posicionamiento destacado (Pro)**: en la búsqueda, los Pro **aparecen
  primero** (`services.findAll`, ranking por suscripción activa).
- **Promociones**: cualquier profesional crea descuentos temporales por servicio
  (precio promo < base, vigencia server-side — la hora la valida el servidor,
  no el dispositivo). Al **activar una promo se notifica automáticamente** (por
  lotes, in-app + push) a los clientes que **guardaron ese servicio en
  favoritos** — motor de demanda recurrente. En la
  tab **Promociones** del cliente, las promos de **Pro aparecen primero**
  (`promoServices`: Pro primero, luego mayor % de descuento).
- **Motor social (engagement del marketplace, gratis para clientes)**:
  - **Favoritos**: el cliente guarda servicios/profesionales (corazón), tiene
    su pantalla "Mis favoritos" y un carrusel en su dashboard. Los favoritos
    **pesan en el ranking de "Populares"** (reservas ×1 + favoritos ×0.5) y
    disparan la notificación de promo.
  - **Vistas**: cada vista de perfil/servicio se registra (excluye auto-vistas);
    los **conteos** los ve todo profesional (gancho para Pro).
- **Sistema de notificaciones completo** (in-app + push Expo/FCM, con
  preferencias por usuario): ciclo de reserva (solicitud → aceptada → en camino
  → finalizada → cancelada a la contraparte), mensajes y ofertas del chat,
  reseñas, **recordatorio de cita** (24h antes, a ambos), **nudge de solicitud
  sin responder** (3h, al pro), **recordatorio de calificar** (24h, al cliente),
  **hitos** (1/5/10/25/50/100 trabajos), y **suscripción Pro** (pago fallido,
  vencida y **por vencer** — dunning de retención). Tocar una push navega
  directo al destino.
- **Dashboard completo (Pro)** vs reducido (Free), con agenda y métricas
  calculadas **server-side** (agenda por fecha real, tasa de aceptación y
  reseñas sin responder sobre todo el histórico).

> **Decisión de producto:** NO se limita el volumen de trabajos del plan gratis
> (se descartó el tope de 10). Razón: en un marketplace 2-lados early-stage,
> topar/quitar oferta productiva starva la liquidez y castiga la conducta que
> más queremos (completar trabajos). Se monetiza por **valor** (visibilidad,
> cobertura, analytics, verificación, soporte), no por muro de volumen.

### ✅ Inteligencia Pro — con llave en el servidor (`ProSubscriptionGuard`)

Estos beneficios Pro están **enforced en backend**: sus queries exigen (1) que
el solicitante consulte **sus propios datos** y (2) **suscripción activa**
(`active`/`trialing`); si no, `ForbiddenException` — aunque se llame a la API
directamente sin pasar por la app. Guard: `auth/guards/pro-subscription.guard.ts`,
aplicado a `professionalConversions`, `professionalMonthlyTrend`,
`professionalAdvancedStats` y `viewers` (con tests).

- **Estadísticas Pro** (`use-analytics.ts` hace `skip` para Free): ingresos
  acumulados/mes y desglose mensual, embudo de negociación (chats → ofertas →
  aceptadas/rechazadas), tendencia mensual, **distribución de calificaciones
  1★–5★**, **clientes que repiten** (% de recurrencia), **rendimiento por
  servicio** (ingresos + trabajos), servicio estrella, actividad reciente,
  consejos accionables.
- **"Quién te vio"** (`viewers`): lista con nombre/foto/ciudad/fecha de quienes
  vieron el perfil y **cada servicio** (pantalla dedicada con paginación).
  Free ve solo los conteos + banner de upsell. Patrón "LinkedIn".
- **"Guardaron sus servicios"**: clientes distintos que guardaron sus servicios
  en favoritos (KPI de demanda latente, en Estadísticas Pro).
- **Visitas** en el menú del perfil (acceso directo a "quién te vio"): solo Pro.
- **Soporte al cliente completo, con prioridad Pro real**: pantalla "Soporte"
  en el perfil (ambos roles) con FAQs editables desde el console + "Contactar a
  soporte" (título, categoría, motivo) → ticket. La cola de agentes ordena
  **Pro primero, luego el caso más antiguo** (`listTickets`: `isPro DESC,
  createdAt ASC` — el `isPro` se congela al crear el ticket, no se puede
  falsear después). El agente responde por un **chat de soporte** (conversación
  tipo SUPPORT, sin necesidad de reserva), mueve el ticket por un timeline de
  estados y al resolver el usuario **califica la atención (1–5)**. Las
  conversaciones quedan como **respaldo permanente**. Herramientas: panel de
  agentes (`apps/support`, puerto 3003, rol SUPPORT) y administración en el
  console (tickets globales + métricas, CRUD de agentes, CRUD de FAQs).

### ⏳ Pendiente — NO usar en la landing hasta implementar

- *(Nada — todos los beneficios ofrecidos están Live y con enforcement real.)*

## 5. Recomendación (acción)

1. **Vender todo lo ✅ Live**: 0% comisión, verificación, cobertura ampliada,
   aparece primero (búsqueda **y** promociones), notificaciones automáticas a
   los favoritos al lanzar promos, **soporte prioritario** y el paquete de
   inteligencia Pro con llave real en el servidor (quién te vio, estadísticas
   completas, demanda guardada).
2. Ya no hay mensajes a evitar: todo lo que se ofrece está implementado.

> Mantener `PLAN_COMPARISON` y `PRO_HIGHLIGHTS` (`src/utils/data.ts`) alineados
> con esta tabla y con la pantalla de suscripción.

## 6. Ángulos de marketing para la landing

Ordenados; **marcados por lo que hoy es cierto**:

1. **Quédese con todo** — "0% de comisión. Cobra el 100% de cada trabajo." ✅
2. **Aparezca primero** — "En búsquedas y en promociones, los clientes lo ven a
   usted antes que a la competencia." ✅
3. **Sus promos se venden solas** — "Lance una promoción y avisamos al instante
   a quienes guardaron su servicio." ✅
4. **Genere confianza** — "Perfil verificado: los clientes contratan a quien
   inspira seguridad." ✅
5. **Cubra toda su zona** — "Con Pro, cobertura ilimitada y nacional." ✅
6. **Sepa quién lo busca** — "Vea quién visitó su perfil y quién guardó sus
   servicios." ✅
7. **Conozca su negocio** — "Estadísticas de ingresos, conversión, reputación y
   clientes que repiten." ✅
8. **Lo atendemos primero** — "Con Pro, sus solicitudes de soporte pasan al
   frente de la cola." ✅

Objeciones:
- *"¿Me cobran por trabajo?"* → **No**, 0% de comisión siempre. ✅
- *"¿Me amarra?"* → **Cancele cuando quiera**, pago con Stripe. ✅ (además se le
  avisa antes de renovar y si falla el cobro — sin sorpresas.)

## 7. Cliente (landing lado cliente)

Enfatizar: **gratis**, **profesionales verificados**, **cerca de usted** (por
ciudad), **negocie por chat**, **sin sorpresas**, **guarde favoritos y entérese de
sus promos**. Todo esto ✅ Live.

## 8. Mantenimiento

Si cambian precios o features, actualizar **en conjunto**:
- Este documento (incluida la columna **Estado**).
- `src/utils/data.ts` → `PLAN_COMPARISON` y `PRO_HIGHLIGHTS`.
- `components/professional/subscription-manager.tsx` (precio y highlights).
- Backend: donde vive el enforcement real (cobertura, ranking de búsqueda y
  promos, y `ProSubscriptionGuard` para analytics/viewers).
- La landing (repo web) — **solo lo ✅ Live**.
