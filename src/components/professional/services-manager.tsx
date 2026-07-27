import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Plus, Pencil, Trash2, Wrench, Briefcase, Search, X } from "lucide-react-native";
import { View, Text, Pressable, TextInput } from "@/tw";
import { NEGOTIABLE_PRICE } from "@/utils/data";
import { formatPrice, formatCordoba } from "@/utils/utils";
import Button from "@/components/ui/button";
import Switch from "@/components/ui/switch";
import Modal from "@/components/ui/modal";
import Loader from "@/components/ui/loader";
import ListFooter from "@/components/ui/list-footer";
import AppHeader from "@/components/layout/app-header";
import ServicePhoto from "@/components/ui/service-photo";
import { useServices } from "@/components/professional/use-services";

/** Gestor de servicios (port de `components/professional/services-manager.tsx`). */
const ServicesManager: React.FC = () => {
  const router = useRouter();
  const {
    loading,
    services,
    toggleActive,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    refetch,
    refreshing,
    loadMore,
    loadingMore,
    nextPage,
    searchInput,
    setSearchInput,
    search,
  } = useServices();

  const Header = (
    <View className="gap-3 pb-1">
      <View className="flex-row items-center justify-between gap-3">
        <Text className="font-display text-3xl text-ink">Mis servicios</Text>
        <Button size="md" onPress={() => router.push("/professional/services/form")}>
          <Plus color="#ffffff" size={18} />
          <Text className="font-sans text-base font-bold text-white">Publicar</Text>
        </Button>
      </View>
      <Text className="font-sans text-base text-ink/70">
        Publique lo que ofrece para que los clientes lo contraten.
      </Text>
      {/* Buscador (server-side, normaliza espacios) */}
      <View className="flex-row items-center gap-2 rounded-2xl border border-ink/15 bg-white px-3">
        <Search color="#1e1b2e66" size={18} />
        <TextInput
          value={searchInput}
          onChangeText={setSearchInput}
          placeholder="Buscar en mis servicios…"
          placeholderTextColor="#1e1b2e66"
          returnKeyType="search"
          className="min-h-[46px] flex-1 font-sans text-base text-ink"
        />
        {searchInput ? (
          <Pressable
            onPress={() => setSearchInput("")}
            hitSlop={8}
            className="active:opacity-70"
          >
            <X color="#1e1b2e66" size={18} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  // Solo el loader a pantalla completa en la primera carga (sin búsqueda), para
  // no desmontar el buscador (y perder el foco) mientras se teclea.
  if (loading && services.length === 0 && !search) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <View className="p-5">{Header}</View>
        <Loader label="Cargando sus servicios…" className="flex-1" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <AppHeader basePath="/professional" />
      <FlatList
        data={services}
        keyExtractor={(s) => s.uuid}
        ListHeaderComponent={Header}
        onRefresh={() => refetch()}
        refreshing={refreshing}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        contentContainerStyle={{ padding: 20, gap: 12 }}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <ListFooter
            loadingMore={loadingMore}
            end={!loadingMore && nextPage == null && services.length > 0}
          />
        }
        ListEmptyComponent={
          search ? (
            // Búsqueda activa sin coincidencias.
            <View className="mt-6 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-mist">
                <Search color="#1e1b2e66" size={28} />
              </View>
              <Text className="mt-4 font-sans font-bold text-ink">
                Sin resultados para «{search}»
              </Text>
              <Text className="mt-1 text-center font-sans text-sm text-ink/60">
                Revise la ortografía o pruebe con otra palabra.
              </Text>
              <Button
                variant="secondary"
                className="mt-5"
                onPress={() => setSearchInput("")}
              >
                Limpiar búsqueda
              </Button>
            </View>
          ) : (
            <View className="mt-6 items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-mist">
                <Briefcase color="#1e1b2e66" size={28} />
              </View>
              <Text className="mt-4 font-sans font-bold text-ink">
                Aún no tiene servicios
              </Text>
              <Text className="mt-1 text-center font-sans text-sm text-ink/60">
                Publique su primer servicio con su precio para empezar a recibir
                clientes.
              </Text>
              <Button
                className="mt-5"
                onPress={() => router.push("/professional/services/form")}
              >
                Publicar servicio
              </Button>
            </View>
          )
        }
        renderItem={({ item }) => {
          const discount =
            item.promoActive &&
            item.basePrice != null &&
            item.effectivePrice != null
              ? Math.round((1 - item.effectivePrice / item.basePrice) * 100)
              : 0;
          return (
            <View
              className={`overflow-hidden rounded-3xl border border-ink/10 ${
                item.isActive ? "bg-white" : "bg-mist"
              }`}
            >
              {/* Banner del servicio (más compacto) con estado y promo sobrepuestos */}
              <View className="relative w-full" style={{ height: 140 }}>
                <ServicePhoto uri={item.photo} fill />
                {discount > 0 ? (
                  <View className="absolute left-3 top-3 rounded-full bg-coral px-2.5 py-1">
                    <Text className="font-sans-bold text-xs text-white">
                      -{discount}%
                    </Text>
                  </View>
                ) : null}
                {!item.isActive ? (
                  <View className="absolute inset-0 items-center justify-center bg-ink/50">
                    <View className="rounded-full bg-white/90 px-3.5 py-1.5">
                      <Text className="font-sans-bold text-xs uppercase tracking-wide text-ink">
                        Pausado
                      </Text>
                    </View>
                  </View>
                ) : null}
              </View>

              {/* Info + gestión */}
              <View className="p-4">
                <View className="flex-row items-start justify-between gap-2">
                  <Text
                    className="min-w-0 flex-1 font-sans text-lg font-bold text-ink"
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>
                  <Switch
                    checked={item.isActive}
                    onChange={() => toggleActive(item)}
                  />
                </View>

                <View className="mt-1.5 flex-row flex-wrap items-center gap-1.5">
                  {item.work?.name ? (
                    <View className="flex-row items-center gap-1">
                      <Wrench color="#ff6a4c" size={13} />
                      <Text
                        className="font-sans text-xs text-ink/60"
                        numberOfLines={1}
                      >
                        {item.work.name}
                      </Text>
                    </View>
                  ) : null}
                  {item.priceType !== NEGOTIABLE_PRICE ? (
                    <View className="rounded-full bg-coral/15 px-2 py-0.5">
                      <Text className="font-sans text-[11px] font-medium text-ink">
                        {item.priceType}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Text
                  className="mt-2 font-sans text-sm leading-relaxed text-ink/60"
                  numberOfLines={2}
                >
                  {item.description}
                </Text>

                {/* Pie: precio + acciones de gestión */}
                <View className="mt-4 flex-row items-end justify-between border-t border-ink/10 pt-4">
                  {discount > 0 &&
                  item.basePrice != null &&
                  item.effectivePrice != null ? (
                    <View>
                      <Text className="font-sans text-[11px] text-ink/45 line-through">
                        {formatCordoba(item.basePrice)}
                      </Text>
                      <Text className="font-display text-2xl text-coral">
                        {formatCordoba(item.effectivePrice)}
                      </Text>
                    </View>
                  ) : (
                    <View>
                      <Text className="font-sans text-[11px] text-ink/45">
                        {item.priceType === NEGOTIABLE_PRICE ? "Tarifa" : "Precio"}
                      </Text>
                      <Text className="font-display text-2xl text-ink">
                        {formatPrice(item)}
                      </Text>
                    </View>
                  )}

                  <View className="flex-row items-center gap-2">
                    <Pressable
                      onPress={() =>
                        router.push(`/professional/services/form?uuid=${item.uuid}`)
                      }
                      className="flex-row items-center gap-1.5 rounded-full border border-ink/15 px-3.5 py-2 active:bg-mist"
                    >
                      <Pencil color="#1e1b2e" size={15} />
                      <Text className="font-sans text-xs font-bold text-ink">
                        Editar
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setDeleteTarget(item)}
                      className="h-9 w-9 items-center justify-center rounded-full border border-destructive/25 active:bg-destructive/10"
                    >
                      <Trash2 color="#dc2626" size={16} />
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          );
        }}
      />

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Eliminar servicio"
      >
        <Text className="font-sans text-sm text-ink/70">
          ¿Seguro que quiere eliminar{" "}
          <Text className="font-bold text-ink">{deleteTarget?.title}</Text>? Esta
          acción no se puede deshacer.
        </Text>
        <View className="mt-5 gap-3">
          <Button variant="accent" fullWidth onPress={confirmDelete}>
            Sí, eliminar
          </Button>
          <Button variant="secondary" fullWidth onPress={() => setDeleteTarget(null)}>
            Cancelar
          </Button>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ServicesManager;
