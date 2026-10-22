import React from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { View, Text } from "@/tw";
import SearchBar from "@/components/client/explore/search-bar";
import CategoryAccess from "@/components/client/explore/category-access";
import ExploreBanner from "@/components/client/explore/explore-banner";
import TopRatedPros from "@/components/client/explore/top-rated-pros";
import PopularServices from "@/components/client/explore/popular-services";
import NearbySection from "@/components/client/explore/nearby/nearby-section";
import AppHeader from "@/components/layout/app-header";

/**
 * Explorar (descubrimiento): buscador, mapa "cerca de usted" (con filtros
 * rápidos y tendencias), categorías, mejor calificados y servicios populares.
 * La búsqueda avanzada vive en `/client/explore/search` y el mapa completo en
 * `/client/explore/map`.
 */
const ExploreView: React.FC = () => {
  const router = useRouter();
  const [query, setQuery] = React.useState<string>("");

  const goSearch = (params?: { q?: string; work?: string }) => {
    const parts: string[] = [];
    if (params?.q) parts.push(`q=${encodeURIComponent(params.q)}`);
    if (params?.work) parts.push(`work=${encodeURIComponent(params.work)}`);
    const suffix = parts.length ? `?${parts.join("&")}` : "";
    router.push(`/client/explore/search${suffix}`);
  };

  const goPro = (uuid: string) => router.push(`/client/professional/${uuid}`);
  const goService = (uuid: string) => router.push(`/client/explore/${uuid}`);

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <AppHeader basePath="/client" />
      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 20 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View>
          <Text className="font-display text-3xl text-ink">Explorar</Text>
          <Text className="mt-1 font-sans text-base text-ink/70">
            ¿Qué necesita hoy? Encuentre al profesional ideal.
          </Text>
        </View>

        {/* Buscador (navega a búsqueda avanzada) + acceso a filtros */}
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={() => goSearch({ q: query.trim() || undefined })}
          onOpenFilters={() => goSearch()}
        />

        {/* Mapa "cerca de usted" + filtros rápidos + tendencias de su zona */}
        <NearbySection onOpenProfessional={goPro} onOpenWork={(work) => goSearch({ work })} />

        <ExploreBanner />

        {/* Categorías (oficios más populares) */}
        <CategoryAccess onSelect={(work) => goSearch({ work })} />

        {/* Profesionales mejor calificados */}
        <TopRatedPros onPress={goPro} />

        {/* Servicios más populares */}
        <PopularServices onPress={goService} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ExploreView;
