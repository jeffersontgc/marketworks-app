import React from "react";
import * as WebBrowser from "expo-web-browser";
import { Text, Pressable } from "@/tw";
import { OSM_ATTRIBUTION_LABEL, OSM_COPYRIGHT_URL } from "@/utils/data";

/**
 * Crédito de OpenStreetMap sobre el mapa (esquina inferior izquierda). La
 * licencia pide que sea visible, no escondido tras un botón; al tocarlo abre
 * la página de derechos de autor de OSM.
 */
const MapAttribution: React.FC = () => (
  <Pressable
    onPress={() => void WebBrowser.openBrowserAsync(OSM_COPYRIGHT_URL)}
    accessibilityRole="link"
    accessibilityLabel="Mapa de OpenStreetMap. Ver derechos de autor"
    hitSlop={8}
    className="absolute bottom-1.5 left-1.5 rounded-md bg-white/85 px-1.5 py-0.5"
  >
    <Text className="font-sans text-[10px] text-ink/70">{OSM_ATTRIBUTION_LABEL}</Text>
  </Pressable>
);

export default MapAttribution;
