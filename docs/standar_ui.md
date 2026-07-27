# Cómo construir la UI en la app MarketWorks (guía para IA y devs)

Esta es **la** guía para construir interfaces en la **app móvil** de MarketWorks (Expo + React Native). Es el equivalente RN de `marketworks-fe/docs/standar_ui.md`: mantiene **la misma paleta, tipografía, componentes y reglas de dominio** que la web, pero traducidas a React Native.

Regla de oro: **antes de escribir markup nuevo, reutilizá los componentes, tokens y helpers que ya existen.** Verificá siempre contra el código real en `src/components/ui/`, `src/tw/` y `src/global.css`; **no inventes props, tokens ni componentes.**

> Diferencia #1 con la web: en RN **no existe `<div>`/`<p>`/`<img>`/hover/focus**. Todo elemento con `className` debe venir de los **wrappers `@/tw`** (§2). Todo lo clickeable es un `Pressable` con feedback `active:`.

---

## 1. Estilo base y paleta (idéntica a la web)

Estructura visual **Positivus**: tipografía grande y bold, tarjetas muy redondeadas con borde oscuro, acentos de color pop. Paleta **"Trío"**: **índigo (ink) + coral + neutros**. **Todo se diseña mobile-first (es una app móvil).**

### Tokens exactos (`src/global.css`, `@theme`)

Definidos con `@theme` (CSS-first, **sin `tailwind.config.js`**). **Nunca uses hex sueltos** en `className`; usá las utilidades de token (`bg-*`, `text-*`, `border-*`). Cuando un color va como **prop** (íconos, `ActivityIndicator`, `trackColor`), sí usás el hex (§7).

| Token         | Valor     | Utilidades                       | Uso                                          |
| ------------- | --------- | -------------------------------- | -------------------------------------------- |
| `ink`         | `#1e1b2e` | `bg-ink` `text-ink` `border-ink` | Texto principal, superficies oscuras, bordes |
| `ink-2`       | `#2a2640` | `bg-ink-2`                       | Índigo más claro (degradados sobre `ink`)    |
| `coral`       | `#ff6a4c` | `bg-coral` `text-coral`          | Acento de marca, highlights, CTA accent      |
| `coral-dark`  | `#f2552f` | `bg-coral-dark`                  | Presionado/variante del coral                |
| `cloud`       | `#f4f2f7` | `bg-cloud`                       | Fondo de pantallas, tarjetas neutras         |
| `white`       | `#ffffff` | `bg-white` `text-white`          | Fondo base, texto sobre oscuro               |
| `destructive` | `#dc2626` | `text-destructive` `border-destructive` | Errores, acciones peligrosas          |

**Alias heredados** (para que el `className` de la web se reuse 1:1): `lime → coral`, `violet → coral`, `mist → cloud`. Siguen existiendo (`bg-mist`, `bg-lime`, `text-violet-700`…) y adoptan el tono nuevo automáticamente. En código nuevo preferí los nombres reales (`coral`/`cloud`), pero **no "arregles"** los usos de `bg-mist`/`bg-lime` existentes.

### Reglas de contraste (obligatorias)

- Texto sobre `coral` → `text-white`.
- Texto sobre `white` o `cloud` → `text-ink`.
- Texto sobre `ink` → `text-white` (principal) o `text-white/70` (secundario).
- Texto secundario sobre claro: `text-ink/70`, `text-ink/60`, `text-ink/55`.
- El color nunca es el único indicador de significado (añadí ícono o texto).

### Radio de tarjeta

- `--radius-card = 2.5rem` (40px) → utilidad **`rounded-card`**. En cards también se usan `rounded-3xl` (24px) y `rounded-2xl` (16px), como en el dashboard real.

---

## 2. Regla RN clave: usá los wrappers `@/tw` (no `react-native` crudo)

En NativeWind v5 + `react-native-css` el `className` **no** funciona sobre los componentes crudos de `react-native`. Por eso hay wrappers en **`src/tw/`** creados con `useCssElement`. **Todo elemento que use `className` debe importarse de `@/tw`.**

```tsx
// ✅ correcto
import { View, Text, Pressable, ScrollView, TextInput, Link } from "@/tw";
import { Image } from "@/tw/image";

// ❌ incorrecto: className no aplica
import { View, Text } from "react-native";
```

Wrappers disponibles:

| Import                       | Reemplaza a                              | Notas |
| ---------------------------- | ---------------------------------------- | ----- |
| `@/tw` → `View`              | `react-native` `View`                    | contenedor base |
| `@/tw` → `Text`              | `react-native` `Text`                    | **todo texto va dentro de `<Text>`** (en RN no hay texto suelto) |
| `@/tw` → `Pressable`         | `react-native` `Pressable`               | clickeable con `active:` |
| `@/tw` → `ScrollView`        | `react-native` `ScrollView`              | soporta `contentContainerClassName` |
| `@/tw` → `TextInput`         | `react-native` `TextInput`               | usá `TextField` salvo casos crudos (chat) |
| `@/tw` → `Link`              | `expo-router` `Link`                     | navegación con `className` |
| `@/tw` → `TouchableHighlight`| `react-native` `TouchableHighlight`      | extrae `underlayColor` del estilo |
| `@/tw` → `AnimatedScrollView`| `Animated.ScrollView` (reanimated)       | scroll animado |
| `@/tw/image` → `Image`       | `expo-image` (`next/image` en la web)    | `source` acepta string o `{ uri }`; remapea `objectFit`→`contentFit` |
| `@/tw/animated` → `Animated.View` | vista animada con `className`       | reanimated + className |

Componentes de `react-native` que **no** llevan `className` (se usan crudos y se estilan con props/`style`): `ActivityIndicator`, `Modal` (RN), `Switch` (RN), `FlatList`, `SectionList`, `KeyboardAvoidingView`. Los de `ui/` ya los envuelven por vos.

---

## 3. Tipografía

Dos fuentes cargadas con `expo-font` / `@expo-google-fonts` en `src/app/_layout.tsx` (`useFonts`):

- **Cuerpo:** Plus Jakarta Sans, con **una utilidad por peso** (cada peso es una familia cargada aparte):
  - `font-sans` → `--font-sans` = `PlusJakartaSans_400Regular` (regular, default).
  - `font-sans-medium` → `--font-sans-medium` = `PlusJakartaSans_600SemiBold`.
  - `font-sans-bold` → `--font-sans-bold` = `PlusJakartaSans_700Bold`.
- **Display (títulos y números grandes):** Sora ExtraBold → `--font-display` → utilidad **`font-display`**.

> ⚠️ En RN el peso de fuente **lo define la familia cargada**, no `font-medium`/`font-bold` (que **no sintetizan grosor** sobre `font-sans`). Para texto semibold/bold usá **`font-sans-medium`** / **`font-sans-bold`** (no `font-sans font-bold`). `font-display` ya es ExtraBold. No agregues fuentes nuevas sin cargarlas en `_layout.tsx`.

Escala (referencia del código real):

| Rol             | Clases                                        |
| --------------- | --------------------------------------------- |
| Título de pantalla | `font-display text-3xl text-ink`           |
| Título de card / hero | `font-display text-xl text-ink` / `text-2xl` |
| Cuerpo          | `font-sans text-base text-ink` (16px)         |
| Secundario      | `font-sans text-sm text-ink/60`               |
| Microcopy/label | `font-sans text-xs` / `text-sm`               |

Aplicá `font-display` también a números grandes (stats, precios, PIN).

---

## 4. Usá SIEMPRE los componentes de `src/components/ui/`

Un solo estándar en toda la app. **No crees botones, inputs, selects, spinners ni badges ad-hoc por pantalla.** Todos tienen **la misma API que la web** (para que el código de las vistas sea casi idéntico).

### `Button` — `ui/button.tsx`

Único botón del sistema. Renderiza un `Pressable`. Con `href` navega (`router.push`); si no, ejecuta `onPress`.

| Prop          | Tipo / valores                                       | Default   |
| ------------- | ---------------------------------------------------- | --------- |
| `variant`     | `primary` (ink) · `secondary` (outline blanco) · `accent` (coral) | `primary` |
| `size`        | `md` (min-h 44px) · `lg` (min-h 52px)                | `md`      |
| `fullWidth`   | `boolean`                                            | `false`   |
| `loading`     | `boolean` — muestra `ActivityIndicator` y deshabilita | `false`  |
| `loadingText` | `string`                                             | —         |
| `href`        | `string` — navega con `router.push`                  | —         |
| `onPress`     | `() => void`                                         | —         |
| `disabled`    | `boolean`                                            | —         |
| `className`   | `string`                                             | —         |

`children` puede ser un `string` (se envuelve en `<Text>` automáticamente) **o** JSX (ícono + `<Text>`), como en el dashboard: `<Button onPress={…}><Search color="#ffffff" size={18} /><Text className="…">Buscar</Text></Button>`.

```tsx
import Button from "@/components/ui/button";

<Button href="/register/client" variant="primary" size="lg">Crear cuenta</Button>
<Button variant="secondary" onPress={cancelar}>Cancelar</Button>
<Button loading={saving} loadingText="Creando…" onPress={handleSubmit(onSubmit)}>Agregar servicio</Button>
```

Reglas: **una sola CTA primaria por pantalla**; toda mutación (crear/guardar/subir) usa `loading` + `loadingText`.

### `TextField` — `ui/text-field.tsx`

Único campo de texto del sistema. Envuelve `TextInput` (~50px de alto). Con react-hook-form se usa vía **`Controller`** (RN no reenvía `ref` como la web).

Props: `label` (obligatorio), `error?`, `helper?`, `isPassword?` (toggle ojo + `secureTextEntry`), `className?` + **todos los props de `TextInput`** (`value`, `onChangeText`, `onBlur`, `placeholder`, `keyboardType`, `autoCapitalize`, `autoComplete`, `secureTextEntry`, …).

```tsx
<Controller
  control={control}
  name="email"
  rules={{ required: "El correo es obligatorio" }}
  render={({ field: { value, onChange, onBlur }, fieldState }) => (
    <TextField
      label="Correo electrónico"
      keyboardType="email-address"
      autoCapitalize="none"
      autoComplete="email"
      value={value}
      onChangeText={onChange}
      onBlur={onBlur}
      error={fieldState.error?.message}
    />
  )}
/>
<TextField label="Contraseña" isPassword value={pw} onChangeText={setPw} />
```

Nunca uses `TextInput` pelado para inputs de formulario (excepción justificada: el input del chat).

### `Combobox` — `ui/combobox.tsx`

**El único select del sistema.** En RN abre un `Modal` con `FlatList` seleccionable (no existe `react-select`). **Misma API de strings que la web.**

| Prop         | Tipo                              | Notas |
| ------------ | --------------------------------- | ----- |
| `label`      | `string`                          | obligatorio |
| `options`    | `ComboboxOption[]`                | `{ value: string; label: string }` (de `utils/data.ts`) |
| `value`      | `string \| string[]`              | string en single, array en multi |
| `onChange`   | `(v: string \| string[]) => void` | |
| `isMulti`    | `boolean`                         | multi muestra botón "Listo" |
| `placeholder`, `isDisabled`, `error`, `hideLabel`, `className` | | |
| `instanceId` | `string`                          | **solo por paridad con la web; no se usa en RN** |

```tsx
<Combobox label="Oficio" options={works} value={workUuid}
  onChange={(v) => setWorkUuid(v as string)} />
<Combobox label="Idiomas" isMulti options={LANGUAGES} value={langs}
  onChange={(v) => setLangs(v as string[])} />
```

Opciones estáticas en `utils/data.ts` (`LANGUAGES`, `SERVICE_PRICE_TYPES`, `WEEK_DAYS`, `TIME_OPTIONS`, `DOCUMENT_TYPES`, `REPORT_REASONS`). Nunca `<select>`/pickers ad-hoc.

### `Modal` — `ui/modal.tsx`

Diálogo sobre `Modal` de RN (`transparent`, `animationType="fade"`, `statusBarTranslucent`). Scrim `bg-black/50`, se cierra tocando el backdrop o la X. En mobile se ancla abajo (bottom-sheet, `rounded-t-3xl`); en `sm:` se centra.

Props: `open`, `onClose`, `title?`, `children`. Usalo para subidas, confirmaciones y formularios cortos.

### `Loader` — `ui/loader.tsx`

**Único estado de carga.** `ActivityIndicator` coral. Por defecto centrado (`min-h-[240px]`). **No crear `ActivityIndicator` ad-hoc** por pantalla.

Props: `label?` (default "Cargando…"; `""` lo oculta), `size?` (`sm`/`md`/`lg`), `inline?`, `className?`.

```tsx
<Loader label="Cargando tu panel…" className="flex-1" />   // bloque centrado
<Loader inline size="sm" label="" />                        // inline
```

Patrón carga + refetch: mantené los datos previos visibles; mostrá el `Loader` completo solo cuando **aún no hay datos** (`loading && data.length === 0`), como en `client/dashboard.tsx`.

### `StatusBadge` — `ui/status-badge.tsx`

Badge de estado de reserva, **compartido cliente/profesional**. Pill con punto + label. Exporta `STATUS_LABEL(status)`.

Props: `status` (`BookingStatus`), `size?` (`sm`/`md`), `className?`.

Estados/colores: Solicitada (amber), Aceptada (blue), En camino (violet), En progreso (coral), Completada (emerald), Cancelada (red). No declares badges locales.

### `Check` — `ui/check.tsx`

Sello de **verificado**: círculo coral + check blanco. Devuelve `null` si `verified` es falsy.

Props: `verified?` (boolean|null), `size?` (`sm`/`md`).

```tsx
<Check verified={!!professional.isVerified} size="sm" />
```

### `Switch` — `ui/switch.tsx`

Toggle sobre `Switch` de RN, coral cuando está activo. Props: `checked`, `onChange(v)`, `label?`, `description?`. Sin `label` devuelve solo el toggle.

### `ServicePhoto` — `ui/service-photo.tsx`

Banner de un servicio. Props: `uri?`, `height?`, `fill?`, `className?`. Si no hay `uri`, muestra un **placeholder** gris con la marca "MarketWorks" (nunca un hueco vacío). `fill` lo hace ocupar todo el contenedor padre (para cards de fondo).

### `CenterModal` — `ui/center-modal.tsx`

Modal **centrado** con backdrop oscuro y scroll interno, para contenido que no debe mover la página (ej. desgloses en Análisis). Props: `open`, `onClose`, `children`.

### `FormSection` — `ui/form-section.tsx`

Tarjeta de sección para agrupar campos de formularios largos: chip de ícono coral + título. Props: `icon` (Lucide), `title`, `children`.

### Toasts / notificaciones — `context/toast.tsx` (`useToast()`)

**Única forma de dar feedback de una acción.** NO uses `Alert.alert` para éxito/error/aviso. Toast **arriba centrado**, chico y no invasivo (deja pasar los toques), animado y con auto-cierre (~2.6s). Icono + texto según tipo:

| Método | Icono | Color | Uso |
| ------ | ----- | ----- | --- |
| `toast.success(msg)` | `CheckCircle2` | verde `#16a34a` | acción completada (crear/editar/eliminar/enviar) |
| `toast.error(msg)` | `XCircle` | rojo `#dc2626` | fallo (usar `err.message` o un mensaje por defecto) |
| `toast.warning(msg)` | `AlertTriangle` | ámbar `#f59e0b` | validación suave (falta un campo, permiso denegado) |
| `toast.info(msg)` | `Info` | ink | informativo |

```tsx
import { useToast } from "@/context/toast";

const toast = useToast();
try {
  await updateService(...);
  toast.success("Servicio actualizado");
} catch (err: any) {
  toast.error(err.message || "No se pudo actualizar.");
}
```

Reglas: mensajes cortos, en **usted**; toda mutation de acción muestra `success` al ok y `error` al fallar. Las **confirmaciones destructivas** siguen siendo `Modal`/confirm (el toast es solo el resultado). Envíos por socket (chat) no toastean para no ser ruidosos.

---

## 5. Helpers de marca (equivalencias web → RN)

En la web hay clases `.card-pop`/`.mark-lime` en `globals.css`. En RN **no** se portaron como clases globales; se replican con utilidades y `style` puntual:

| Web                          | RN / NativeWind |
| ---------------------------- | --------------- |
| `.card-pop` (borde ink + sombra desplazada) | Card real de la app: `rounded-3xl border border-ink/10 bg-white p-5` (patrón dominante). Para la sombra "stacked" usá `shadowColor`, `shadowOffset:{0,5}`, `shadowOpacity:1`, `shadowRadius:0`, `elevation:5` vía `style`. |
| `.mark-lime` (highlight)     | `<View className="self-start rounded-lg bg-coral px-3 py-1"><Text className="text-white …">…</Text></View>` (el "pill" que abre pantallas, ver login/dashboard). |
| `rounded-[2.5rem]`           | `rounded-card` (40px) |
| Focus ring `ring-coral`      | N/A en móvil (no hay foco de teclado) → usar estado `active:` |
| `hover:`                     | N/A → `Pressable` con `active:opacity-90` / `active:opacity-80` |
| Degradados `from-ink to-ink-2` | `expo-linear-gradient` / `react-native-linear-gradient` (requiere dev build) |

**Patrón de card real** (repetido en dashboards): `rounded-3xl border border-ink/10 bg-white p-5` (blanca) o `rounded-3xl border border-ink bg-ink p-4` (oscura, KPIs).

---

## 6. Layout, áreas seguras y teclado (obligatorio en RN)

- **`SafeAreaView`** de `react-native-safe-area-context` (no la de `react-native`) envuelve **cada pantalla**. Usá `edges={["top"]}` cuando la pantalla vive bajo Tabs (la barra inferior ya reserva su espacio), como en `client/dashboard.tsx`:
  ```tsx
  import { SafeAreaView } from "react-native-safe-area-context";
  <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>…</SafeAreaView>
  ```
  Para padding dinámico manual usá `useSafeAreaInsets()`. El `SafeAreaProvider` ya está montado una sola vez en el root layout.
- **Teclado:** toda pantalla con inputs usa **`KeyboardAwareScrollView`** (`react-native-keyboard-aware-scroll-view`) para que el campo enfocado quede visible. Aplica a login, registro (cliente/profesional), crear servicio, perfil, modales con inputs. El chat usa `KeyboardAvoidingView`.
  ```tsx
  <KeyboardAwareScrollView
    contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: "center" }}
    keyboardShouldPersistTaps="handled" enableOnAndroid extraScrollHeight={20}>
    {/* campos */}
  </KeyboardAwareScrollView>
  ```
- **Contenedor de pantalla:** `flex-1 bg-cloud` (o `bg-white` en auth) + un `ScrollView` con `contentContainerClassName="p-5 gap-5"`. Padding estándar de pantalla `p-5`/`p-6`; de card `p-5`.
- **Alto:** `flex-1` (nunca alturas fijas de pantalla). Repetir `style={{ flex: 1 }}` junto a `className="flex-1"` en `SafeAreaView` es el patrón usado (robustez).
- **Sin scroll horizontal accidental**; imágenes con tamaño explícito (`style={{ width, height }}`) o `w-full`.
- **`StatusBar`:** `<StatusBar style="dark" />` está montado global en el root layout (fondos claros). Solo las pantallas de fondo oscuro (`welcome`, gate `index`, shell `AuthScreen`) declaran localmente `<StatusBar style="light" />`.
- **Header compartido:** las pantallas **raíz de tab** de ambos roles (dashboards) montan `AppHeader` (`components/layout/app-header.tsx`) con la prop `basePath` (`"/professional"`/`"/client"`). Da acceso a mensajes, notificaciones (con badge de no leídos) y al menú del avatar (Mi perfil / Cerrar sesión). No dupliques esa fila en cada pantalla.

### Listas: `FlatList`, no `.map` en `ScrollView`

- **Toda colección larga se renderiza con `FlatList`** (o `SectionList`): explorar (cards), reservas, conversaciones, notificaciones, servicios, reseñas, opciones del Combobox. Da virtualización y scroll fluido.
  ```tsx
  <FlatList
    data={items}
    keyExtractor={(it) => it.uuid}                 // estable (uuid)
    renderItem={({ item }) => <Card item={item} />} // item memoizado con React.memo
    ListEmptyComponent={<EmptyState />}
    ListHeaderComponent={<Header />}                 // filtros/encabezado dentro de la lista
    onEndReached={loadMore} onEndReachedThreshold={0.5}
    showsVerticalScrollIndicator={false}
  />
  ```
- **No anidar** `FlatList` vertical dentro de un `ScrollView` vertical (rompe la virtualización). Filtros/encabezado van en `ListHeaderComponent`.
- Grids (explorar) con `numColumns` + `columnWrapperStyle`, no `flex-wrap` en un `ScrollView`.
- Listas cortas y fijas (KPIs, timeline) sí pueden ir con `.map` dentro de un `ScrollView` (como el dashboard).

---

## 7. Iconografía

- **Solo `lucide-react-native`** (mismos nombres que `lucide-react` en la web). Prohibido emojis como íconos.
- **El color del ícono va por prop `color` (hex), NO por `className`.** El tamaño por prop `size` (número).
  ```tsx
  import { ShieldCheck } from "lucide-react-native";
  <ShieldCheck color="#ff6a4c" size={20} />;           // coral
  <House color={color} size={size} />                   // en Tabs, color/size vienen del tab bar
  ```
- Hex de referencia: coral `#ff6a4c`, ink `#1e1b2e`, blanco `#ffffff`, ink al 40% `#1e1b2e66`, ink al 50% `#1e1b2e80`.
- En Tabs, los íconos reciben `color`/`size` del `tabBarIcon` (activo = coral, inactivo = `#1e1b2e66`).

---

## 8. Accesibilidad e interacción

- **Touch targets ≥ 44×44px** (`Button` `md` ya cumple con `min-h-[44px]`; botones solo-ícono usan `h-9 w-9`/`h-10 w-10`).
- Todo lo clickeable es `Pressable` con feedback: `active:opacity-90` (cards/botones) o `active:opacity-80`/`active:opacity-70` (filas/opciones).
- Botones solo-ícono: `accessibilityRole="button"` + `accessibilityLabel`. Íconos informativos: `accessibilityLabel` en el contenedor (ej. `Check`).
- No hay hover/focus de teclado en móvil: no repliques `hover:`/`focus-visible:` de la web.

---

## 9. Copy (texto de interfaz)

- Español, tratamiento formal de **"usted"** en **todo** el texto visible ("¿No tiene cuenta?", "Regístrese", "Inicie sesión", "Ingrese el código"), tono cercano y profesional. **No usar voseo** ("tenés"/"registrate") — se migró todo a usted.
- **Sin cifras inventadas** (usuarios/ventas). Diferenciadores verificables ("0 comisiones", "trabajos ilimitados").
- CTAs: verbo + acción ("Explorar servicios", "Crear cuenta").
- **Labels de atributos por oficio en 3ª persona / usted** ("¿Atiende a domicilio?", "Tamaños que maneja") — el mismo label lo lee el profesional y el cliente. Vienen del backend; no los reescribas.
- Moneda en córdobas: `formatPrice` / `formatCordoba` (`utils/utils.ts`) formatean `NIO` como `C$`.

---

## 10. Reglas de código de UI

- Pantallas (`src/app/**`): **arrow function** tipada, `import React` explícito, orden de hooks (`useState → useEffect → useMemo → useCallback → useRef`). Ver [`standards.md`](./standards.md).
- **Rutas delgadas:** cada archivo en `app/**` solo importa y renderiza un componente de `components/<módulo>/` (salvo pantallas simples ya escritas inline). Nunca metas lógica de negocio en `app/`.
- Componentes en `components/<módulo>/`; hooks de lógica junto al módulo (`use-*.ts`).
- Estilos con utilidades de token, sin hex sueltos en `className` (los hex van solo en props de color de íconos/`ActivityIndicator`/`trackColor`). `clsx` para clases condicionales.
- Elementos con `className` **siempre** desde `@/tw` (§2).

---

## 11. Checklist antes de dar por terminada una pantalla

- [ ] Todo elemento con `className` viene de `@/tw` (`View`/`Text`/`Pressable`/`ScrollView`/`TextInput`/`Link`) o `@/tw/image`.
- [ ] `SafeAreaView` (de `react-native-safe-area-context`) envuelve la pantalla; `edges` correcto bajo Tabs.
- [ ] `KeyboardAwareScrollView` en pantallas con inputs.
- [ ] Usa tokens (`ink`/`coral`/`cloud`), sin hex en `className`.
- [ ] Reutiliza `Button`, `TextField`, `Combobox`, `Modal`, `Loader`, `StatusBadge`, `Check`, `Switch`, `ServicePhoto`, `CenterModal`, `FormSection` antes de crear markup nuevo.
- [ ] Colecciones con `FlatList` (`keyExtractor` estable, item memoizado); nunca `.map` para listas largas.
- [ ] Íconos de `lucide-react-native` con `color`/`size` por prop (no `className`).
- [ ] Botones de mutación con `loading` + `loadingText`; carga con `<Loader />` (nunca `ActivityIndicator` ad-hoc).
- [ ] `Pressable` con feedback `active:`; touch targets ≥44px.
- [ ] Una sola CTA primaria; copy honesto, labels de atributos en 3ª persona.
- [ ] Reglas de dominio respetadas (ver [`domain.md`](./domain.md)): mapa solo profesional, PIN lo muestra el cliente, etc.
- [ ] `npx tsc --noEmit` limpio; corre en Expo Go / dev build sin warnings de RN.
