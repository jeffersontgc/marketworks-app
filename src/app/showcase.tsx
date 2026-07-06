import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import { ScrollView, View, Text } from "@/tw";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import Loader from "@/components/ui/loader";
import Check from "@/components/ui/check";
import StatusBadge from "@/components/ui/status-badge";
import Combobox from "@/components/ui/combobox";
import Modal from "@/components/ui/modal";
import { BookingStatus } from "@/graphql/enums";

const OFICIOS = [
  { value: "1", label: "Electricista" },
  { value: "2", label: "Plomero / Fontanero" },
  { value: "3", label: "Carpintero" },
];

export default function ShowcaseScreen() {
  const [name, setName] = React.useState("");
  const [oficio, setOficio] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }}>
      <ScrollView className="flex-1" contentContainerClassName="p-6 gap-6">
        <View>
          <Text className="font-display text-3xl text-ink">marketworks</Text>
          <Text className="mt-1 font-sans text-base text-ink/60">
            Componentes base (Fase 3)
          </Text>
        </View>

        {/* Botones */}
        <View className="gap-3 rounded-card bg-white p-6">
          <Text className="font-display text-lg text-ink">Botones</Text>
          <Button variant="primary">Buscar profesionales</Button>
          <Button variant="secondary">Cancelar</Button>
          <Button variant="accent">Explorar servicios</Button>
          <Button loading loadingText="Creando…">
            Agregar
          </Button>
        </View>

        {/* Inputs */}
        <View className="gap-4 rounded-card bg-white p-6">
          <Text className="font-display text-lg text-ink">Inputs</Text>
          <TextField
            label="Nombre"
            placeholder="Tu nombre"
            value={name}
            onChangeText={setName}
          />
          <TextField label="Contraseña" placeholder="••••••" isPassword />
          <Combobox
            label="Oficio"
            options={OFICIOS}
            value={oficio}
            onChange={(v) => setOficio(v as string)}
            placeholder="Todos los oficios"
          />
        </View>

        {/* Badges + verificado */}
        <View className="gap-3 rounded-card bg-white p-6">
          <Text className="font-display text-lg text-ink">Estados</Text>
          <View className="flex-row flex-wrap gap-2">
            <StatusBadge status={BookingStatus.Pending} />
            <StatusBadge status={BookingStatus.Accepted} />
            <StatusBadge status={BookingStatus.OnTheWay} />
            <StatusBadge status={BookingStatus.InProgress} />
            <StatusBadge status={BookingStatus.Completed} />
            <StatusBadge status={BookingStatus.Cancelled} />
          </View>
          <View className="flex-row items-center gap-2">
            <Text className="font-sans text-base text-ink">Jefferson Quezada</Text>
            <Check verified size="sm" />
          </View>
        </View>

        {/* Loader + Modal */}
        <View className="gap-3 rounded-card bg-white p-6">
          <Text className="font-display text-lg text-ink">Loader / Modal</Text>
          <Loader inline label="Cargando…" />
          <Button variant="secondary" onPress={() => setModalOpen(true)}>
            Abrir modal
          </Button>
        </View>
      </ScrollView>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Ejemplo de modal"
      >
        <Text className="font-sans text-base text-ink/70">
          Este es el componente Modal del sistema, con scrim y cierre por
          backdrop o botón.
        </Text>
        <Button className="mt-5" fullWidth onPress={() => setModalOpen(false)}>
          Entendido
        </Button>
      </Modal>
    </SafeAreaView>
  );
}
