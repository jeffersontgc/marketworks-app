import React from "react";
import { Plus, MapPin, Globe2, Pencil, Trash2, Lock } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import Switch from "@/components/ui/switch";
import Modal from "@/components/ui/modal";
import Loader from "@/components/ui/loader";
import CoverageMap from "@/components/profile/coverage-map";
import { useCoverage } from "@/components/profile/use-coverage";

/** Zonas de cobertura (port de `components/profile/coverage-manager.tsx`). */
const CoverageManager: React.FC = () => {
  const {
    isPro,
    loading,
    coverages,
    initialCenter,
    existingZones,
    canAddMore,
    open,
    setOpen,
    editing,
    national,
    setNational,
    label,
    setLabel,
    lat,
    setLat,
    lng,
    setLng,
    radiusKm,
    setRadiusKm,
    saving,
    deleteTarget,
    setDeleteTarget,
    openCreate,
    openEdit,
    handleSubmit,
    confirmDelete,
  } = useCoverage();

  return (
    <View className="gap-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="font-sans text-lg font-bold text-ink">
            Zonas de cobertura
          </Text>
          <Text className="mt-0.5 font-sans text-sm text-ink/60">
            Define dónde ofreces tus servicios para que te encuentren los
            clientes correctos.
          </Text>
        </View>
      </View>

      <Button size="md" onPress={openCreate} disabled={!canAddMore}>
        <Plus color="#ffffff" size={18} />
        <Text className="font-sans text-base font-bold text-white">
          Agregar zona
        </Text>
      </Button>

      {/* Aviso de límite para Free */}
      {!isPro ? (
        <View className="flex-row items-start gap-3 rounded-2xl bg-mist p-4">
          <Lock color="#1e1b2e80" size={16} />
          <Text className="flex-1 font-sans text-sm text-ink/70">
            Con el plan Free puedes definir{" "}
            <Text className="font-bold">1 zona</Text>. Mejora a{" "}
            <Text className="font-bold">Pro</Text> para agregar varias zonas y
            activar la <Text className="font-bold">cobertura nacional</Text>.
          </Text>
        </View>
      ) : null}

      {/* Lista */}
      {loading && coverages.length === 0 ? (
        <Loader label="Cargando…" />
      ) : coverages.length === 0 ? (
        <View className="items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-mist">
            <MapPin color="#1e1b2e66" size={28} />
          </View>
          <Text className="mt-4 font-sans font-bold text-ink">
            Aún no defines tu cobertura
          </Text>
          <Text className="mt-1 text-center font-sans text-sm text-ink/60">
            Agrega la zona donde trabajas para empezar a recibir solicitudes
            cercanas.
          </Text>
        </View>
      ) : (
        <View className="gap-3">
          {coverages.map((item) => (
            <View
              key={item.uuid}
              className="flex-row items-start justify-between gap-3 rounded-3xl border border-ink/10 bg-white p-5"
            >
              <View className="flex-1 flex-row items-start gap-3">
                <View className="h-11 w-11 items-center justify-center rounded-2xl bg-ink">
                  {item.allCoverage ? (
                    <Globe2 color="#ff6a4c" size={20} />
                  ) : (
                    <MapPin color="#ff6a4c" size={20} />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="font-sans font-bold text-ink">
                    {item.allCoverage
                      ? "Cobertura nacional"
                      : item.label || "Zona sin nombre"}
                  </Text>
                  <Text className="mt-0.5 font-sans text-sm text-ink/60">
                    {item.allCoverage
                      ? "Atiendes en todo el país"
                      : `${item.radiusKm ?? 0} km a la redonda`}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center gap-1">
                <Pressable
                  onPress={() => openEdit(item)}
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
          ))}
        </View>
      )}

      {/* Modal crear / editar */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Editar zona" : "Agregar zona"}
      >
        <View className="gap-4">
          {/* Cobertura nacional (Pro) */}
          <View
            className={`flex-row items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 ${
              national ? "border-coral bg-coral/10" : "border-ink/10"
            }`}
          >
            <View className="flex-row items-center gap-2">
              <Globe2 color="#1e1b2e80" size={16} />
              <Text className="font-sans text-sm font-medium text-ink">
                Cobertura nacional
              </Text>
              {!isPro ? (
                <View className="rounded-md bg-mist px-1.5 py-0.5">
                  <Text className="font-sans text-[11px] font-medium text-ink/55">
                    Pro
                  </Text>
                </View>
              ) : null}
            </View>
            <Switch checked={national} onChange={(v) => isPro && setNational(v)} />
          </View>

          {!national ? (
            <>
              <TextField
                label="Nombre de la zona"
                placeholder="Ej. Managua centro"
                value={label}
                onChangeText={setLabel}
              />

              <View>
                <Text className="mb-1.5 font-sans text-sm font-medium text-ink">
                  Punto central y radio
                </Text>
                <Text className="mb-2 font-sans text-xs text-ink/55">
                  Toca el mapa para marcar el centro y ajusta el radio con los
                  controles del mapa.
                  {existingZones.length > 0
                    ? " Tus otras zonas aparecen en gris."
                    : ""}
                </Text>
                <View className="h-72 overflow-hidden rounded-2xl border border-ink/10">
                  <CoverageMap
                    latitude={lat}
                    longitude={lng}
                    radiusKm={Number(radiusKm)}
                    initialCenter={initialCenter}
                    existingZones={existingZones}
                    onPick={(la, ln) => {
                      setLat(la);
                      setLng(ln);
                    }}
                    onRadiusChange={(km) => setRadiusKm(String(km))}
                  />
                </View>
                {lat != null && lng != null ? (
                  <Text className="mt-1.5 font-sans text-xs text-ink/50">
                    Punto: {lat.toFixed(4)}, {lng.toFixed(4)}
                  </Text>
                ) : null}
              </View>
            </>
          ) : null}

          <View className="gap-3 pt-2">
            <Button
              fullWidth
              loading={saving}
              loadingText={editing ? "Guardando…" : "Creando…"}
              onPress={handleSubmit}
            >
              {editing ? "Guardar" : "Agregar"}
            </Button>
            <Button variant="secondary" fullWidth onPress={() => setOpen(false)}>
              Cancelar
            </Button>
          </View>
        </View>
      </Modal>

      {/* Confirmar borrado */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Eliminar zona"
      >
        <Text className="font-sans text-sm text-ink/70">
          ¿Seguro que quieres eliminar esta zona de cobertura?
        </Text>
        <View className="mt-5 gap-3">
          <Button variant="accent" fullWidth onPress={confirmDelete}>
            Sí, eliminar
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onPress={() => setDeleteTarget(null)}
          >
            Cancelar
          </Button>
        </View>
      </Modal>
    </View>
  );
};

export default CoverageManager;
