import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Plus, Pencil, Trash2, Wrench, Briefcase } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { NEGOTIABLE_PRICE } from "@/utils/data";
import { formatPrice } from "@/utils/utils";
import Button from "@/components/ui/button";
import Switch from "@/components/ui/switch";
import Modal from "@/components/ui/modal";
import Loader from "@/components/ui/loader";
import AppHeader from "@/components/layout/app-header";
import ServicePhoto from "@/components/ui/service-photo";
import { useServices } from "@/components/professional/use-services";

/** Gestor de servicios (port de `components/professional/services-manager.tsx`). */
const ServicesManager: React.FC = () => {
  const router = useRouter();
  const { loading, services, toggleActive, deleteTarget, setDeleteTarget, confirmDelete } =
    useServices();

  const Header = (
    <View className="gap-1 pb-1">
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
    </View>
  );

  if (loading && services.length === 0) {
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
        contentContainerStyle={{ padding: 20, gap: 12 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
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
        }
        renderItem={({ item }) => (
          <View
            className={`rounded-3xl border border-ink/10 p-5 ${
              item.isActive ? "bg-white" : "bg-mist"
            }`}
          >
            {item.photo ? (
              <ServicePhoto
                uri={item.photo}
                height={120}
                className="mb-4 rounded-2xl"
              />
            ) : null}

            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1 flex-row items-start gap-3">
                <View className="h-11 w-11 items-center justify-center rounded-2xl bg-ink">
                  <Wrench color="#ff6a4c" size={20} />
                </View>
                <Text className="flex-1 font-sans text-lg font-bold text-ink">
                  {item.title}
                </Text>
              </View>
              <Switch checked={item.isActive} onChange={() => toggleActive(item)} />
            </View>

            {item.priceType !== NEGOTIABLE_PRICE ? (
              <View className="mt-4 self-start rounded-full bg-coral/20 px-3 py-1">
                <Text className="font-sans text-xs font-medium text-ink">
                  {item.priceType}
                </Text>
              </View>
            ) : null}

            <Text className="mt-3 font-sans text-sm text-ink/65" numberOfLines={2}>
              {item.description}
            </Text>

            <View className="mt-5 flex-row items-end justify-between border-t border-ink/10 pt-4">
              <View>
                <Text className="font-sans text-xs text-ink/45">
                  {item.priceType === NEGOTIABLE_PRICE ? "Tarifa" : "Precio"}
                </Text>
                <Text className="font-display text-2xl text-ink">
                  {formatPrice(item)}
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Pressable
                  onPress={() => router.push(`/professional/services/form?uuid=${item.uuid}`)}
                  className="h-10 w-10 items-center justify-center rounded-xl active:bg-mist"
                >
                  <Pencil color="#1e1b2e99" size={20} />
                </Pressable>
                <Pressable
                  onPress={() => setDeleteTarget(item)}
                  className="h-10 w-10 items-center justify-center rounded-xl active:bg-destructive/10"
                >
                  <Trash2 color="#1e1b2e99" size={20} />
                </Pressable>
              </View>
            </View>
          </View>
        )}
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
