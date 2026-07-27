import React from "react";
import { useLocalSearchParams } from "expo-router";
import SearchView from "@/components/client/search-view";

/** Ruta de búsqueda avanzada. Recibe params `q` (texto) y `work` (oficio). */
export default function SearchScreen() {
  const { q, work } = useLocalSearchParams<{ q?: string; work?: string }>();
  return <SearchView initialSearch={q} initialWorkUuid={work} />;
}
