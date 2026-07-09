import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Star,
  Navigation,
  CheckCircle2,
} from "lucide-react-native";
import { ScrollView, View, Text, Pressable } from "@/tw";
import TextField from "@/components/ui/text-field";
import Button from "@/components/ui/button";
import Switch from "@/components/ui/switch";
import Modal from "@/components/ui/modal";
import SectionHeader from "@/components/profile/section-header";
import { useClientProfile } from "@/components/client/use-client-profile";

/** Sub-pantalla "Mis direcciones" del cliente: CRUD de direcciones. */
const ClientAddresses: React.FC = () => {
  const {
    addresses,
    open,
    setOpen,
    editing,
    label,
    setLabel,
    reference,
    setReference,
    loc,
    isDefault,
    setIsDefault,
    savingAddr,
    deleteTarget,
    setDeleteTarget,
    locating,
    captureLocation,
    openCreate,
    openEdit,
    saveAddress,
    setDefault,
    confirmDelete,
  } = useClientProfile();

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <StatusBar style="dark" />
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-5">
        <SectionHeader
          title="Mis direcciones"
          subtitle="Las usa al contratar para indicar dónde es el trabajo."
        />

        <Button variant="secondary" className="self-start" onPress={openCreate}>
          <Plus color="#1e1b2e" size={18} />
          <Text className="font-sans text-sm font-bold text-ink">
            Agregar dirección
          </Text>
        </Button>

        {addresses.length === 0 ? (
          <View className="rounded-3xl border border-dashed border-ink/15 bg-white p-8">
            <Text className="text-center font-sans text-sm text-ink/55">
              Aún no tiene direcciones guardadas.
            </Text>
          </View>
        ) : (
          <View className="gap-3">
            {addresses.map((a) => (
              <View
                key={a.uuid}
                className="flex-row items-start gap-3 rounded-3xl border border-ink/10 bg-white p-4"
              >
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-mist">
                  <MapPin color="#1e1b2e80" size={20} />
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <Text className="font-sans font-bold text-ink" numberOfLines={1}>
                      {a.label || "Dirección"}
                    </Text>
                    {a.isDefault ? (
                      <View className="rounded-full bg-coral/10 px-2 py-0.5">
                        <Text className="font-sans text-xs font-medium text-coral">
                          Predeterminada
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  {a.reference ? (
                    <Text className="mt-0.5 font-sans text-sm text-ink/60" numberOfLines={2}>
                      {a.reference}
                    </Text>
                  ) : null}
                  <Text className="mt-0.5 font-sans text-xs text-ink/40">
                    {a.latitude.toFixed(4)}, {a.longitude.toFixed(4)}
                  </Text>
                  {!a.isDefault ? (
                    <Pressable
                      onPress={() => setDefault(a)}
                      className="mt-2 flex-row items-center gap-1 self-start active:opacity-70"
                    >
                      <Star color="#ff6a4c" size={14} />
                      <Text className="font-sans text-xs font-medium text-coral">
                        Marcar predeterminada
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
                <View className="flex-row items-center gap-1">
                  <Pressable
                    onPress={() => openEdit(a)}
                    accessibilityLabel="Editar"
                    className="h-9 w-9 items-center justify-center rounded-xl active:bg-mist"
                  >
                    <Pencil color="#1e1b2e99" size={16} />
                  </Pressable>
                  <Pressable
                    onPress={() => setDeleteTarget(a)}
                    accessibilityLabel="Eliminar"
                    className="h-9 w-9 items-center justify-center rounded-xl active:bg-destructive/10"
                  >
                    <Trash2 color="#1e1b2e99" size={16} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Modal dirección */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Editar dirección" : "Agregar dirección"}
      >
        <View className="gap-4">
          <TextField
            label="Etiqueta"
            placeholder="Casa, Trabajo…"
            value={label}
            onChangeText={setLabel}
          />
          <TextField
            label="Referencia"
            placeholder="Ej. portón verde, frente a la pulpería"
            value={reference}
            onChangeText={setReference}
          />
          <View>
            <Text className="mb-1.5 font-sans text-sm font-medium text-ink">
              Ubicación <Text className="text-ink/45">(obligatoria)</Text>
            </Text>
            <View className="flex-row items-center justify-between gap-3 rounded-2xl border border-ink/15 p-3">
              <View className="flex-row items-center gap-2">
                <View
                  className={`h-9 w-9 items-center justify-center rounded-xl ${
                    loc ? "bg-coral" : "bg-mist"
                  }`}
                >
                  {loc ? (
                    <CheckCircle2 color="#ffffff" size={20} />
                  ) : (
                    <MapPin color="#1e1b2e80" size={20} />
                  )}
                </View>
                <Text className="font-sans text-sm text-ink/70">
                  {loc ? "Ubicación lista" : "Aún sin ubicación"}
                </Text>
              </View>
              <Button
                variant="secondary"
                loading={locating}
                loadingText="Obteniendo…"
                onPress={captureLocation}
              >
                <Navigation color="#1e1b2e" size={16} />
                <Text className="font-sans text-sm font-bold text-ink">
                  {loc ? "Actualizar" : "Usar mi ubicación"}
                </Text>
              </Button>
            </View>
          </View>
          <Switch
            label="Dirección predeterminada"
            checked={isDefault}
            onChange={setIsDefault}
          />
          <View className="gap-3 pt-1">
            <Button
              fullWidth
              loading={savingAddr}
              loadingText="Guardando…"
              onPress={saveAddress}
            >
              {editing ? "Guardar" : "Agregar"}
            </Button>
            <Button variant="secondary" fullWidth onPress={() => setOpen(false)}>
              Cancelar
            </Button>
          </View>
        </View>
      </Modal>

      {/* Modal eliminar */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Eliminar dirección"
      >
        <Text className="font-sans text-sm text-ink/70">
          ¿Seguro que quiere eliminar{" "}
          <Text className="font-bold text-ink">
            {deleteTarget?.label || "esta dirección"}
          </Text>
          ?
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

export default ClientAddresses;
