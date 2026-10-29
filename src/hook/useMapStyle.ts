import React from "react";
import type { StyleSpecification } from "@maplibre/maplibre-react-native";
import { loadMapStyle } from "@/lib/map-style";
import { MAP_STYLE_URL } from "@/utils/data";

/**
 * Estilo para `<Map mapStyle>`: Bright con la paleta de la marca. Si la
 * descarga falla, cae a la URL de Bright tal cual (el mapa se ve igual de
 * funcional, solo sin la paleta). `null` mientras se resuelve.
 */
export const useMapStyle = (): StyleSpecification | string | null => {
  const [mapStyle, setMapStyle] = React.useState<StyleSpecification | string | null>(null);

  React.useEffect(() => {
    let isCancelled = false;
    loadMapStyle()
      .then((style) => {
        if (!isCancelled) setMapStyle(style);
      })
      .catch(() => {
        if (!isCancelled) setMapStyle(MAP_STYLE_URL);
      });
    return () => {
      isCancelled = true;
    };
  }, []);

  return mapStyle;
};
