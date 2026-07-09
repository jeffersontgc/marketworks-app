# MarketWorks App (Expo) — Documentación

Documentación técnica de la **app móvil** de MarketWorks (`marketworks-app`, Expo + React Native). El objetivo es dar a una IA o dev **contexto completo del proyecto y cómo construir UI** en la app.

Es la contraparte RN de `marketworks-fe/docs/`: mantiene la **misma paleta, componentes (mismas props), datos, auth y reglas de dominio** que la web, pero adaptados a React Native / Expo. Para el porqué del port, ver `marketworks-fe/docs/WEBAPP_TO_APP.md`.

Esta carpeta `docs/` es la **fuente única de verdad** de la app. Para construir UI, empezá por [`standar_ui.md`](./standar_ui.md); para convenciones de código, [`standards.md`](./standards.md).

## Índice

| Documento | Descripción |
|---|---|
| [standar_ui.md](./standar_ui.md) | **Cómo la IA debe construir la UI en RN**: wrappers `@/tw`, paleta y tokens exactos, tipografía, uso obligatorio de los componentes de `ui/` (con props reales), `SafeAreaView`/teclado/`FlatList`, iconografía, accesibilidad y checklist. **Empezá por acá.** |
| [PROJECT_STRUCTURE_CONTEXT.md](./PROJECT_STRUCTURE_CONTEXT.md) | Mapa de onboarding: árbol de `src/`, stack, módulos nativos, cómo generar el APK y qué requiere dev build. |
| [architecture.md](./architecture.md) | Stack Expo SDK 56 + Expo Router, NativeWind v5 (CSS-first), Apollo v3, providers del root layout, capa de 4 contextos, módulos nativos y Expo Go vs dev build. |
| [standards.md](./standards.md) | Estándares de código: rutas delgadas, componentes por módulo, hooks `use-*.ts`, helpers en `utils/`, descomposición, Loader único, verificación. |
| [components.md](./components.md) | Inventario de `ui/` (props reales) + resumen de módulos. |
| [routing.md](./routing.md) | Mapa de rutas de Expo Router: `(auth)`, `client/` (Tabs + ocultas), `professional/` (Tabs + ocultas), guards por rol. |
| [data.md](./data.md) | Apollo v3 (`lib/apollo.ts`, authLink SecureStore, errorLink), `config.ts`, `querys.ts`, cache policies, `useDebounce`, realtime socket.io, uploads y codegen diferido. |
| [auth.md](./auth.md) | Token en `expo-secure-store`, capa de 4 contextos (`useAuth`/`useGlobal`/`useProfessional`/`useClient`), login/registro (RegisterInput con GPS), Google Sign-In, reset de contraseña, guards por layout, TODO de refresh. |
| [environment.md](./environment.md) | Variables `EXPO_PUBLIC_*`, archivos `.env*`, Google Maps key en `app.json`, notas de red en dispositivo. |
| [domain.md](./domain.md) | Reglas de negocio (idénticas a la web): quién agenda, estados, PIN, mapa solo profesional, verificado, atributos por oficio. |
| [modelo-de-negocio.md](./modelo-de-negocio.md) | **Modelo de negocio**: qué es gratis y qué es Pro, precio, comparación Free vs Pro, ángulos de marketing y mensajería para la landing. Fuente de verdad de la oferta comercial. |

## Convenciones

- Todo en **español**, tratamiento formal de **"usted"** (labels de atributos por oficio en 3ª persona / usted).
- Antes de construir, leé [`standar_ui.md`](./standar_ui.md) y [`standards.md`](./standards.md).
- Verificá siempre contra el código real (`src/components/ui/`, `src/tw/`, `src/global.css`, `src/utils/querys.ts`); no inventes props, tokens ni rutas. El app tiene diferencias RN respecto a la web.
