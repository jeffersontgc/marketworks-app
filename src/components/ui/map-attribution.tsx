import React from "react";
import * as WebBrowser from "expo-web-browser";
import { Text, Pressable } from "@/tw";
import { MAP_ATTRIBUTION_LABEL, OSM_COPYRIGHT_URL } from "@/utils/data";

/**
 * Crédito de OpenFreeMap / OpenMapTiles / OpenStreetMap sobre el mapa (esquina inferior izquierda). La
 * licencia pide que sea visible, no escondido tras un botón; al tocarlo abre
 * la página de derechos de autor de OSM.
 */
interface MapAttributionProps {
  /** Distancia al borde inferior (px): para quedar por encima de una hoja que tapa el mapa. */
  bottomOffset?: number;
}

const DEFAULT_BOTTOM_OFFSET = 6;

const MapAttribution: React.FC<MapAttributionProps> = ({ bottomOffset = DEFAULT_BOTTOM_OFFSET }) => (
  <Pressable
    onPress={() => void WebBrowser.openBrowserAsync(OSM_COPYRIGHT_URL)}
    accessibilityRole="link"
    accessibilityLabel="Mapa de OpenFreeMap con datos de OpenStreetMap. Ver derechos de autor"
    hitSlop={8}
    className="absolute left-1.5 rounded-md bg-white/85 px-1.5 py-0.5"
    style={{ bottom: bottomOffset }}
  >
    <Text className="font-sans text-[10px] text-ink/70">{MAP_ATTRIBUTION_LABEL}</Text>
  </Pressable>
);

export default MapAttribution;
