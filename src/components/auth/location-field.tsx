import React from "react";
import { Alert } from "react-native";
import * as Location from "expo-location";
import { MapPin, Navigation, CheckCircle2 } from "lucide-react-native";
import { View, Text } from "@/tw";
import Button from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import type { LatLng } from "@/graphql/types";

interface Props {
  value: LatLng | null;
  onChange: (loc: LatLng) => void;
  error?: boolean;
}

/**
 * Captura de ubicación precisa para el registro (obligatoria). Port del web:
 * modal de consentimiento + geolocalización. En RN usa `expo-location`
 * (funciona en Expo Go).
 */
const LocationField: React.FC<Props> = ({ value, onChange, error }) => {
  const [open, setOpen] = React.useState(false);
  const [locating, setLocating] = React.useState(false);

  const capture = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permiso denegado",
          "Necesitamos el permiso de ubicación. Activalo en Ajustes.",
        );
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      onChange({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      setOpen(false);
    } catch {
      Alert.alert("Error", "No pudimos obtener tu ubicación. Revisá los permisos.");
    } finally {
      setLocating(false);
    }
  };

  return (
    <View>
      <Text className="mb-1.5 font-sans text-sm font-medium text-ink">
        Ubicación <Text className="text-ink/45">(obligatoria)</Text>
      </Text>
      <View
        className={`flex-row items-center justify-between gap-3 rounded-2xl border p-3 ${
          error ? "border-destructive" : "border-ink/15"
        }`}
      >
        <View className="flex-row items-center gap-2">
          <View
            className={`h-9 w-9 items-center justify-center rounded-xl ${
              value ? "bg-coral" : "bg-mist"
            }`}
          >
            {value ? (
              <CheckCircle2 color="#ffffff" size={20} />
            ) : (
              <MapPin color="#1e1b2e80" size={20} />
            )}
          </View>
          <Text className="font-sans text-sm text-ink/70">
            {value ? "Ubicación lista" : "Aún sin ubicación"}
          </Text>
        </View>
        <Button variant="secondary" onPress={() => setOpen(true)}>
          <Navigation color="#1e1b2e" size={16} />
          <Text className="font-sans text-sm font-bold text-ink">
            {value ? "Actualizar" : "Usar mi ubicación"}
          </Text>
        </Button>
      </View>
      {error ? (
        <Text className="mt-1.5 font-sans text-sm text-destructive">
          Capturá tu ubicación para continuar.
        </Text>
      ) : null}

      <Modal open={open} onClose={() => setOpen(false)} title="Compartir tu ubicación">
        <Text className="font-sans text-sm leading-relaxed text-ink/70">
          Necesitamos tu ubicación para conectarte con personas y servicios
          cercanos. No se muestra tu ubicación exacta a otros usuarios y podrás
          gestionarla luego desde tu cuenta.
        </Text>
        <Button
          className="mt-5"
          fullWidth
          loading={locating}
          loadingText="Obteniendo…"
          onPress={capture}
        >
          Permitir y usar mi ubicación
        </Button>
        <Button
          variant="secondary"
          className="mt-3"
          fullWidth
          onPress={() => setOpen(false)}
        >
          Cancelar
        </Button>
      </Modal>
    </View>
  );
};

export default LocationField;
