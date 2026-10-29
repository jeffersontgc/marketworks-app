import type { StyleSpecification } from "@maplibre/maplibre-react-native";
import { MAP_STYLE_URL } from "@/utils/data";
import { applyMapPalette } from "@/utils/map-style";

let mapStylePromise: Promise<StyleSpecification> | null = null;

/**
 * Estilo del mapa con la paleta de la marca. Se descarga una vez por sesión y
 * lo comparten todos los mapas. Si falla, el próximo intento vuelve a pedirlo.
 */
export const loadMapStyle = (): Promise<StyleSpecification> => {
  mapStylePromise ??= fetch(MAP_STYLE_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`Estilo del mapa: HTTP ${response.status}`);
      return response.json() as Promise<StyleSpecification>;
    })
    .then(applyMapPalette)
    .catch((error: unknown) => {
      mapStylePromise = null;
      throw error;
    });
  return mapStylePromise;
};
