import type { LayerSpecification, StyleSpecification } from "@maplibre/maplibre-react-native";
import { MAP_HIDDEN_LAYER_PREFIXES, MAP_PALETTE } from "@/utils/data";

/** Vías principales de Bright (y sus versiones de puente y túnel). */
const MAJOR_ROAD_PATTERN =
  /^(highway|bridge|tunnel)-(motorway|motorway-link|trunk|primary|trunk-primary|secondary-tertiary|link)$/;
const MAJOR_ROAD_CASING_PATTERN =
  /^(highway|bridge|tunnel)-(motorway|motorway-link|trunk|primary|trunk-primary|secondary-tertiary|link)-casing$/;
const MINOR_ROAD_PATTERN = /^(highway|bridge|tunnel)-(minor|service-track)$/;
const WATERWAY_PATTERN = /^waterway[-_]/;
const PARK_LAYER_IDS = new Set(["park", "landcover-grass", "landcover-grass-park", "landcover-wood"]);

const isHiddenLayer = (layerId: string): boolean =>
  MAP_HIDDEN_LAYER_PREFIXES.some((prefix) => layerId.startsWith(prefix));

/** Color de la paleta para una capa, o null si se deja como viene en Bright. */
const getPaletteColor = (layer: LayerSpecification): { property: string; color: string } | null => {
  const { id, type } = layer;
  if (type === "background") return { property: "background-color", color: MAP_PALETTE.land };
  if (type === "line" && MAJOR_ROAD_CASING_PATTERN.test(id)) {
    return { property: "line-color", color: MAP_PALETTE.majorRoadCasing };
  }
  if (type === "line" && MAJOR_ROAD_PATTERN.test(id)) {
    return { property: "line-color", color: MAP_PALETTE.majorRoad };
  }
  if (type === "line" && MINOR_ROAD_PATTERN.test(id)) {
    return { property: "line-color", color: MAP_PALETTE.minorRoad };
  }
  if (type === "line" && WATERWAY_PATTERN.test(id)) {
    return { property: "line-color", color: MAP_PALETTE.water };
  }
  if (type === "fill" && id === "water") return { property: "fill-color", color: MAP_PALETTE.water };
  if (type === "fill" && PARK_LAYER_IDS.has(id)) return { property: "fill-color", color: MAP_PALETTE.park };
  return null;
};

/**
 * Bright con la paleta de la marca: oculta puntos de interés y recolorea
 * tierra, vías, agua y parques. Función pura: no muta el estilo recibido.
 */
export const applyMapPalette = (style: StyleSpecification): StyleSpecification => ({
  ...style,
  layers: style.layers.map((layer) => {
    if (isHiddenLayer(layer.id)) {
      return { ...layer, layout: { ...layer.layout, visibility: "none" } } as LayerSpecification;
    }
    const paletteColor = getPaletteColor(layer);
    if (!paletteColor || !("paint" in layer)) return layer;
    return {
      ...layer,
      paint: { ...layer.paint, [paletteColor.property]: paletteColor.color },
    } as LayerSpecification;
  }),
});
