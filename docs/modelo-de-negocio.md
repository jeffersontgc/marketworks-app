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
  calificar). Nunca pagan por usar la app.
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
| Pro | **C$499 / mes** | Suscripción vía Stripe · cancela cuando quiera |

Gancho: *"Menos de C$17 al día. Se paga solo con un trabajo extra al mes."*

> ⚠️ El "C$499" hoy es **solo texto** en la app (`subscription-manager.tsx`). El
> monto real lo define el `priceId` de Stripe (`EXPO_PUBLIC_STRIPE_PRICE_ID`).
> **Sincronizar**: el precio del `priceId` de Stripe debe ser exactamente C$499,
> o cambiar el texto. No están atados en código.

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
| **Zonas de cobertura** | 1 zona, sin nacional | Ilimitadas + nacional | ✅ Live (enforced en backend) |
| Dashboard de gestión | Reducido | Completo | ✅ Live (solo UI) |
| Estadísticas / Analytics | ❌ | ✅ | ⚠️ Parcial (bloqueo solo en la app) |
| Trabajos (volumen) | Ilimitados | Ilimitados | ✅ Sin tope (decidido: no limitar volumen) |
| **Posicionamiento destacado** | Normal | Aparece primero | ✅ Live (Pro rankea primero en búsqueda) |
| Soporte | Estándar | Prioritario | ⏳ No verificable en código |

## 4. Detalle por estado

### ✅ Live — se puede prometer en la landing

- **0% de comisión** (ambos planes).
- **Verificación solo con Pro**: solicitar verificación de cuenta requiere plan
  Pro activo (`verification-manager.tsx`). El sello se muestra a quien esté
  verificado.
- **Cobertura ampliada (Pro)** — *el único diferenciador con enforcement real en
  el servidor*: Básico solo puede definir **1 zona** y **no** cobertura nacional;
  Pro define zonas ilimitadas y nacional (`users.service.ts`, `ForbiddenException`).
- **Dashboard completo (Pro)** vs reducido (Free): Pro ve trabajos de hoy,
  ingresos del mes, reputación y agenda; Free ve KPIs básicos + tarjeta de upsell
  (`dashboard-view.tsx`). Es diferenciación de UI (mismos datos de servidor).
- **Posicionamiento destacado (Pro)**: en la búsqueda de profesionales, los Pro
  (suscripción activa) **aparecen primero** dentro del mismo criterio de filtros;
  empate → más reciente. Enforced en backend (`services.findAll`, ranking por
  suscripción activa + `createdAt`).

> **Decisión de producto:** NO se limita el volumen de trabajos del plan gratis
> (se descartó el tope de 10). Razón: en un marketplace 2-lados early-stage,
> topar/quitar oferta productiva starva la liquidez y castiga la conducta que
> más queremos (completar trabajos). Se monetiza por **valor** (visibilidad,
> cobertura, analytics, verificación, soporte), no por muro de volumen.

### ⚠️ Parcial — necesita trabajo antes de promocionar fuerte

- **Analytics / Estadísticas**: bloqueado **solo en la app** (`use-analytics.ts`
  hace `skip` y muestra upsell). El **backend NO valida suscripción**
  (`analytics.resolver.ts` solo pide autenticación) → un Free podría leer sus
  analytics por API directa. **Pendiente**: gatear los resolvers de analytics por
  suscripción en el backend para que sea un beneficio Pro real y seguro.

### ⏳ Pendiente — NO usar en la landing hasta implementar

*(Ninguno crítico. Ver ⚠️ Parcial: falta cerrar el gate de analytics en el
backend.)*

## 5. Recomendación (acción)

1. **Cerrar antes de lanzar**:
   - Gate de analytics por suscripción en el **backend** (hoy solo se bloquea en
     la app; ver ⚠️ Parcial).
   - *(Ya implementado ✅: boost de Pro en búsqueda "aparece primero".)*
2. **Quitarlos del mensaje** hasta implementarlos, y vender lo que SÍ existe:
   **0% comisión**, **verificación**, **cobertura ampliada**, **dashboard Pro**.

> Mantener `PLAN_COMPARISON` y `PRO_HIGHLIGHTS` (`src/utils/data.ts`) alineados con
> esta tabla: hoy también prometen "3 al mes" y "aparece primero" (no
> implementados) en la pantalla de suscripción de la app.

## 6. Ángulos de marketing para la landing

Ordenados; **marcados por lo que hoy es cierto**:

1. **Quédese con todo** — "0% de comisión. Cobra el 100% de cada trabajo." ✅
2. **Genere confianza** — "Perfil verificado: los clientes contratan a quien
   inspira seguridad." ✅
3. **Cubra toda su zona** — "Con Pro, cobertura ilimitada y nacional; llegue a
   más clientes." ✅
4. **Conozca su negocio** — "Estadísticas de ingresos, conversión y reputación."
   ⚠️ (cerrar el gate en backend antes de destacarlo)
5. **Aparezca primero** — "Posicionamiento destacado: los clientes lo ven a usted
   antes que a la competencia." ✅

Objeciones:
- *"¿Me cobran por trabajo?"* → **No**, 0% de comisión siempre. ✅
- *"¿Me amarra?"* → **Cancele cuando quiera**, pago con Stripe. ✅

## 7. Cliente (landing lado cliente)

Enfatizar: **gratis**, **profesionales verificados**, **cerca de usted** (por
ciudad), **negocie por chat**, **sin sorpresas**. Todo esto ✅ Live.

## 8. Mantenimiento

Si cambian precios o features, actualizar **en conjunto**:
- Este documento (incluida la columna **Estado**).
- `src/utils/data.ts` → `PLAN_COMPARISON` y `PRO_HIGHLIGHTS`.
- `components/professional/subscription-manager.tsx` (precio y highlights).
- Backend: donde se implemente el enforcement real (cap de trabajos, boost de
  ranking, gate de analytics, cobertura).
- La landing (repo web) — **solo lo ✅ Live**.
