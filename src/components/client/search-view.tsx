import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, X } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { useExploreFilters, type ExploreFiltersApi } from "@/components/client/explore/use-explore-filters";
import SearchBar from "@/components/client/explore/search-bar";
import ProfessionalCard from "@/components/client/explore/professional-card";
import ExploreFilters from "@/components/client/explore/explore-filters";
import CategoryChips from "@/components/client/explore/category-chips";
import type { ProGroup } from "@/components/client/explore/types";
import Modal from "@/components/ui/modal";
import Button from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import ErrorState from "@/components/ui/error-state";
import ListFooter from "@/components/ui/list-footer";
import { useGoBack } from "@/hook/useGoBack";
import { friendlyError } from "@/lib/errors";

const EXPLORE_HREF = "/client/explore";

const pluralize = (count: number, singular: string, plural: string) =>
  `${count} ${count === 1 ? singular : plural}`;

interface SearchListHeaderProps {
  filters: ExploreFiltersApi;
  autoFocus: boolean;
  onOpenFilters: () => void;
}

/**
 * Cabecera de la lista (buscador, chips, categorías, contador). Siempre se
 * renderiza dentro del mismo `FlatList`: si cambiara de árbol, el `TextInput`
 * se desmontaría y el teclado se cerraría en cada búsqueda.
 */
const SearchListHeader: React.FC<SearchListHeaderProps> = ({
  filters,
  autoFocus,
  onOpenFilters,
}) => (
  <View className="gap-4 pb-1">
    <SearchBar
      value={filters.search}
      onChangeText={filters.setSearch}
      onOpenFilters={onOpenFilters}
      autoFocus={autoFocus}
      activeFiltersCount={filters.chips.length}
    />

    {filters.chips.length > 0 && (
      <View className="flex-row flex-wrap gap-2">
        {filters.chips.map((chip) => (
          <Pressable
            key={chip.id}
            onPress={chip.onRemove}
            accessibilityRole="button"
            accessibilityLabel={`Quitar filtro ${chip.label}`}
            className="flex-row items-center gap-1 rounded-full bg-coral/10 px-3 py-1 active:opacity-70"
          >
            <Text className="font-sans-medium text-xs text-coral">{chip.label}</Text>
            <X color="#ff6a4c" size={12} />
          </Pressable>
        ))}
      </View>
    )}

    <CategoryChips
      options={filters.workOptions}
      active={filters.workUuid}
      onSelect={filters.onWorkChange}
    />

    <View className="flex-row items-end justify-between">
      <Text className="font-display text-lg text-ink">Resultados</Text>
      <Text className="font-sans text-sm text-ink/55" accessibilityLiveRegion="polite">
        {filters.isRefreshing
          ? "Buscando…"
          : pluralize(filters.total, "profesional", "profesionales")}
      </Text>
    </View>
  </View>
);

/** Estado de la lista sin resultados visibles: cargando, error o vacío. */
const SearchListEmpty: React.FC<{ filters: ExploreFiltersApi }> = ({ filters }) => {
  if (filters.isRefreshing) return <Loader label="Cargando profesionales…" />;
  if (filters.error) {
    return (
      <ErrorState
        className="mt-8"
        message={friendlyError(filters.error, "No se pudieron cargar los resultados.")}
        onRetry={() => filters.refetch()}
      />
    );
  }
  return (
    <View className="mt-8 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
      <Text className="font-sans-bold text-ink">Sin resultados</Text>
      <Text className="mt-1 text-center font-sans text-sm text-ink/60">
        Pruebe con menos filtros o cambie el oficio.
      </Text>
      {filters.chips.length > 0 && (
        <Button variant="secondary" className="mt-4" onPress={filters.clearAll}>
          Limpiar filtros
        </Button>
      )}
    </View>
  );
};

const renderProfessional = ({ item }: { item: ProGroup }) => <ProfessionalCard pro={item} />;
const extractProfessionalKey = (professional: ProGroup) => professional.uuid;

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
  const handleBack = useGoBack(EXPLORE_HREF);
  const filters = useExploreFilters({ search: initialSearch, workUuid: initialWorkUuid });
  const [isFiltersOpen, setIsFiltersOpen] = React.useState<boolean>(false);
  const shouldAutoFocus = !initialWorkUuid && !initialSearch;
  const hasReachedEnd =
    !filters.isLoadingMore && !filters.hasMore && filters.professionals.length > 0;

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <View className="px-5 pt-2">
        <Pressable
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
        >
          <ArrowLeft color="#1e1b2e" size={18} />
          <Text className="font-sans-bold text-sm text-ink">Explorar</Text>
        </Pressable>
      </View>

      <FlatList
        data={filters.professionals}
        keyExtractor={extractProfessionalKey}
        renderItem={renderProfessional}
        ListHeaderComponent={
          <SearchListHeader
            filters={filters}
            autoFocus={shouldAutoFocus}
            onOpenFilters={() => setIsFiltersOpen(true)}
          />
        }
        ListEmptyComponent={<SearchListEmpty filters={filters} />}
        ListFooterComponent={
          <ListFooter loadingMore={filters.isLoadingMore} end={hasReachedEnd} />
        }
        contentContainerStyle={{ padding: 20, gap: 16 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onEndReached={filters.loadMore}
        onEndReachedThreshold={0.4}
      />

      <Modal open={isFiltersOpen} onClose={() => setIsFiltersOpen(false)} title="Filtros">
        <ExploreFilters filters={filters} />
        <View className="mt-4 flex-row gap-3">
          {filters.chips.length > 0 && (
            <Button variant="secondary" className="flex-1" onPress={filters.clearAll}>
              Limpiar
            </Button>
          )}
          <Button className="flex-1" onPress={() => setIsFiltersOpen(false)}>
            <Text className="font-sans-bold text-base text-white">
              Ver {pluralize(filters.total, "resultado", "resultados")}
            </Text>
          </Button>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default SearchView;
