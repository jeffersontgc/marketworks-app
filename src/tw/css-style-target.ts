import type React from "react";
import type { StyleProp, ViewStyle } from "react-native";

/** Props de destino que mapea `useCssElement` (className → style, etc.). */
export interface CssStyleTargets {
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

/**
 * `useCssElement` calcula todas las rutas `a.b.c` de las props del componente
 * (`ComponentPropsDotNotation`); con componentes de props enormes (Link,
 * ScrollView, expo-image) TypeScript se rinde (TS2589/TS2590). Solo le
 * importan los destinos de estilo, así que se le pasa el componente tipado
 * con ellos. En runtime es el mismo componente y recibe todas las props.
 */
export const asCssStyleTarget = <P,>(component: React.ComponentType<P>) =>
  component as unknown as React.ComponentType<CssStyleTargets>;
