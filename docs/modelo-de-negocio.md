# Modelo de negocio — MarketWorks

Fuente de verdad de **qué es gratis y qué es Pro**, para producto, marketing y la
landing. Los valores de la tabla deben mantenerse sincronizados con
`src/utils/data.ts` (`PLAN_COMPARISON`, `PRO_HIGHLIGHTS`).

## 1. Resumen

MarketWorks es un **marketplace de servicios** de dos lados en Nicaragua que
conecta **clientes** con **profesionales verificados** (oficios).

- **Clientes**: uso **100% gratuito** (buscar, contactar, reservar, chatear,
  calificar). Nunca pagan por usar la app.
- **Profesionales**: modelo **freemium**. Plan **Básico (gratis)** con límites, y
  plan **Pro (suscripción)** que quita límites y agrega herramientas de negocio.
- **Comisión por trabajo: 0%** en ambos planes. MarketWorks **no cobra comisión**
  por trabajo cerrado; el ingreso del negocio proviene de la **suscripción Pro**.

> Diferenciador clave: **sin comisiones**. El profesional se queda con el 100% de
> lo que cobra; solo paga (si quiere) una mensualidad fija por las herramientas Pro.

## 2. Precio

| Plan | Precio | Cobro |
| ---- | ------ | ----- |
| Básico | **Gratis** | — |
| Pro | **C$499 / mes** | Suscripción vía Stripe · cancela cuando quiera |

Gancho de marketing: *"Menos de C$17 al día. Se paga solo con un trabajo extra al mes."*

## 3. Comparación Free vs Pro (profesional)

| Funcionalidad | Básico (Gratis) | Pro (C$499/mes) |
| ------------- | --------------- | --------------- |
| Trabajos al mes | **3** | **Ilimitados** |
| Posicionamiento en búsquedas | Normal | **Destacado (aparece primero)** |
| Comisión por trabajo | 0% | 0% |
| Perfil verificado | ✅ | ✅ |
| Publicar servicios | ✅ | ✅ |
| Chat, reservas y PIN de inicio | ✅ | ✅ |
| Estadísticas del negocio (analytics) | ❌ | ✅ |
| Dashboard con herramientas de gestión | Básico | **Completo** |
| Soporte | Estándar | **Prioritario** |

## 4. Qué es Pro-only vs Free (detalle de producto)

**Disponible para todos (Básico y Pro):**
- Registro, perfil y **verificación** (documentos → sello de verificado).
- Publicar y editar servicios; activar/desactivar disponibilidad.
- Recibir solicitudes, chatear, aceptar/rechazar y completar reservas (PIN).
- Recibir reseñas y calificaciones.
- **0% de comisión**.

**Exclusivo Pro:**
- **Trabajos ilimitados** al mes (Básico tope de 3).
- **Posicionamiento destacado** en las búsquedas de su zona.
- **Estadísticas / Analytics** (módulo completo, ordenado por importancia):
  - **Ingresos acumulados** (NIO y USD).
  - **Desglose por mes**: total, promedio por trabajo y **detalle por reserva**
    (servicio, fecha/hora, cliente, monto) en un modal.
  - **Consejos accionables** (insights) según su desempeño.
  - **Conversión de negociación** (chats → contratación).
  - **KPIs derivados**: ingreso por trabajo, tasa de finalización, ofertas aceptadas.
  - **Tendencia** de ingresos y trabajos mes a mes.
  - **Trabajos** completados vs cancelados.
  - **Embudo de negociación** (chats → ofertas → aceptadas).
  - **Reputación**: calificación, reseñas y **% de 5★**.
  - **Servicio más rentable** (servicio estrella).
- **Dashboard completo** (el Básico ve una versión reducida):
  - Trabajos de hoy (tira horizontal)
  - Solicitudes por aceptar con acción rápida
  - Resumen del mes (por cobrar, cobrado, aceptación %)
  - Reputación (calificación + reseñas)
  - Agenda de próximos trabajos
- **Soporte prioritario**.

> Nota de implementación: el gate real está en `hasActiveSubscription`
> (contexto `professional`), y el límite de 3 trabajos/mes se valida en el
> backend.

## 5. Ángulos de marketing (para la landing)

Propuestas de valor Pro, ordenadas por fuerza de conversión:

1. **Sin límites** — "Acepte todos los clientes que quiera. Sin tope de 3 al mes."
2. **Aparezca primero** — "Posicionamiento destacado: más clientes lo ven a usted antes que a la competencia."
3. **Conozca su negocio** — "Vea sus ingresos mes a mes, cuánto gana por trabajo, su reputación y consejos para crecer con datos."
4. **Quédese con todo** — "0% de comisión. Cobra el 100% de cada trabajo."
5. **Confianza** — "Perfil verificado: los clientes contratan a quien inspira seguridad."

Objeciones y respuestas:
- *"¿Vale la pena C$499?"* → se paga con **un solo trabajo extra** al mes.
- *"¿Me cobran por trabajo?"* → **No**, 0% de comisión siempre.
- *"¿Me amarra?"* → **Cancele cuando quiera**, pago seguro con Stripe.

## 6. Mensajería sugerida para la landing

Estructura recomendada de la sección Pro vs Free en la landing (web):

- **Hero**: "Consiga más clientes y haga crecer su negocio" + CTA "Empiece gratis".
- **Cómo funciona** (3 pasos): publique su servicio → reciba solicitudes → cobre sin comisión.
- **Tabla comparativa** Básico vs Pro (usar la sección 3 tal cual).
- **Beneficios Pro** (cards): usar `PRO_HIGHLIGHTS` (trabajos ilimitados, aparece primero, estadísticas…).
- **Precio**: C$499/mes con el gancho de "C$17 al día".
- **CTA final**: "Empiece gratis, mejore a Pro cuando quiera".

Para el **cliente**, la landing debe enfatizar: **gratis**, **profesionales verificados**, **cerca de usted**, **negocie por chat**, **sin sorpresas**.

## 7. Mantenimiento

Si cambian precios o features, actualizar **en conjunto**:
- Este documento.
- `src/utils/data.ts` → `PLAN_COMPARISON` y `PRO_HIGHLIGHTS`.
- Pantalla de suscripción (`components/professional/subscription-manager.tsx`).
- Analytics (`components/analytics/analytics-view.tsx` + `use-analytics.ts`) y el dashboard (`components/dashboard/`), donde vive el gate real por `hasActiveSubscription`.
- La landing (repo web).
