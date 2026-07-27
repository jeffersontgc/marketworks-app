import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowLeft, Search, SlidersHorizontal, X } from "lucide-react-native";
import { View, Text, Pressable, TextInput } from "@/tw";
import { useExploreFilters } from "@/components/client/explore/use-explore-filters";
import ProfessionalCard from "@/components/client/explore/professional-card";
import ExploreFilters from "@/components/client/explore/explore-filters";
import CategoryChips from "@/components/client/explore/category-chips";
import Modal from "@/components/ui/modal";
import Button from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import ListFooter from "@/components/ui/list-footer";

interface Props {
  initialSearch?: string;
  initialWorkUuid?: string;
}

/**
 * Búsqueda avanzada de profesionales: buscador, filtros (modal), chips aplicados
 * y lista de resultados. Toda la lógica de filtros vive en `useExploreFilters`,
 * sembrado con los params de navegación. Página aparte del descubrimiento.
 */
const SearchView: React.FC<Props> = ({ initialSearch, initialWorkUuid }) => {
  const router = useRouter();
  const f = useExploreFilters({
    search: initialSearch,
    workUuid: initialWorkUuid,
  });
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  const ListHeader = (
    <View className="gap-4 pb-1">
      {/* Buscador + filtros */}
      <View className="flex-row items-center gap-2">
        <View className="flex-1 flex-row items-center gap-2 rounded-2xl border border-ink/15 bg-white px-3">
          <Search color="#1e1b2e66" size={18} />
          <TextInput
            value={f.search}
            onChangeText={f.setSearch}
            placeholder="Buscar servicio…"
            placeholderTextColor="#1e1b2e66"
            autoFocus={!initialWorkUuid && !initialSearch}
            className="min-h-[46px] flex-1 font-sans text-base text-ink"
          />
        </View>
        <Pressable
          onPress={() => setFiltersOpen(true)}
          className="h-[46px] flex-row items-center gap-1.5 rounded-2xl border border-ink/15 bg-white px-3"
        >
          <SlidersHorizontal color="#1e1b2e" size={18} />
          {f.chips.length > 0 && (
            <View className="h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1">
              <Text className="font-sans text-xs font-bold text-white">
                {f.chips.length}
              </Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Chips aplicados */}
      {f.chips.length > 0 && (
        <View className="flex-row flex-wrap gap-2">
          {f.chips.map((c) => (
            <Pressable
              key={c.id}
              onPress={c.onRemove}
              className="flex-row items-center gap-1 rounded-full bg-coral/10 px-3 py-1"
            >
              <Text className="font-sans text-xs font-medium text-coral">
                {c.label}
              </Text>
              <X color="#ff6a4c" size={12} />
            </Pressable>
          ))}
        </View>
      )}

      {/* Categorías por oficio (cambio rápido) */}
      <CategoryChips
        options={f.workOptions}
        active={f.workUuid}
        onSelect={f.onWorkChange}
      />

      {/* Encabezado de resultados */}
      <View className="flex-row items-end justify-between">
        <Text className="font-display text-lg text-ink">Resultados</Text>
        <Text className="font-sans text-sm text-ink/55">
          {f.loading && f.resultsCount === 0
            ? "Buscando…"
            : `${f.total} ${f.total === 1 ? "profesional" : "profesionales"}`}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <View className="px-5 pt-2">
        <Pressable
          onPress={() => router.back()}
          className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
        >
          <ArrowLeft color="#1e1b2e" size={18} />
          <Text className="font-sans text-sm font-bold text-ink">Explorar</Text>
        </Pressable>
      </View>

      {f.loading && f.resultsCount === 0 ? (
        <View className="flex-1">
          <View className="p-5">{ListHeader}</View>
          <Loader label="Cargando profesionales…" className="flex-1" />
        </View>
      ) : (
        <FlatList
          data={f.professionals}
          keyExtractor={(p) => p.uuid}
          renderItem={({ item }) => <ProfessionalCard pro={item} />}
          ListHeaderComponent={ListHeader}
          contentContainerStyle={{ padding: 20, gap: 16 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onEndReached={f.loadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            <ListFooter
              loadingMore={f.loadingMore}
              end={!f.loadingMore && !f.hasMore && f.professionals.length > 0}
            />
          }
          ListEmptyComponent={
            <View className="mt-8 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
              <Text className="font-sans font-bold text-ink">Sin resultados</Text>
              <Text className="mt-1 text-center font-sans text-sm text-ink/60">
                Pruebe con menos filtros o cambie el oficio.
              </Text>
              {f.chips.length > 0 && (
                <Button variant="secondary" className="mt-4" onPress={f.clearAll}>
                  Limpiar filtros
                </Button>
              )}
            </View>
          }
        />
      )}

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filtros">
        <ExploreFilters f={f} />
        <View className="mt-4 flex-row gap-3">
          {f.chips.length > 0 && (
            <Button variant="secondary" className="flex-1" onPress={f.clearAll}>
              Limpiar
            </Button>
          )}
          <Button className="flex-1" onPress={() => setFiltersOpen(false)}>
            <Text className="font-sans text-base font-bold text-white">
              Ver {f.total} {f.total === 1 ? "resultado" : "resultados"}
            </Text>
          </Button>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default SearchView;
