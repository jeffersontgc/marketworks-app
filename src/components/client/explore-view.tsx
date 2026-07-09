import React from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Search, SlidersHorizontal } from "lucide-react-native";
import { View, Text, Pressable, TextInput } from "@/tw";
import CategoryAccess from "@/components/client/explore/category-access";
import ExploreBanner from "@/components/client/explore/explore-banner";
import TopRatedPros from "@/components/client/explore/top-rated-pros";
import PopularServices from "@/components/client/explore/popular-services";
import NearYou from "@/components/client/explore/near-you";
import AppHeader from "@/components/layout/app-header";

/**
 * Explorar (descubrimiento): buscador, categorías, mejor calificados, servicios
 * populares y cerca de usted. No filtra aquí: toda acción navega a la página de
 * búsqueda avanzada (`/client/explore/search`), que mantiene su propia lógica.
 */
const ExploreView: React.FC = () => {
  const router = useRouter();
  const [query, setQuery] = React.useState("");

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
        <View className="flex-row items-center gap-2">
          <View className="flex-1 flex-row items-center gap-2 rounded-2xl border border-ink/15 bg-white px-3">
            <Search color="#1e1b2e66" size={18} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => goSearch({ q: query.trim() || undefined })}
              returnKeyType="search"
              placeholder="Buscar servicio…"
              placeholderTextColor="#1e1b2e66"
              className="min-h-[46px] flex-1 font-sans text-base text-ink"
            />
          </View>
          <Pressable
            onPress={() => goSearch()}
            className="h-[46px] items-center justify-center rounded-2xl border border-ink/15 bg-white px-3"
          >
            <SlidersHorizontal color="#1e1b2e" size={18} />
          </Pressable>
        </View>

        <ExploreBanner />

        {/* Categorías (oficios más populares) */}
        <CategoryAccess onSelect={(work) => goSearch({ work })} />

        {/* Profesionales mejor calificados */}
        <TopRatedPros onPress={goPro} />

        {/* Servicios más populares */}
        <PopularServices onPress={goService} />

        {/* Cerca de usted (ciudad del cliente) */}
        <NearYou onPress={goPro} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ExploreView;
