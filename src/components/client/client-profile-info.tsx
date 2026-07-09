import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { Camera } from "lucide-react-native";
import { View, Text } from "@/tw";
import { Image } from "@/tw/image";
import TextField from "@/components/ui/text-field";
import Combobox from "@/components/ui/combobox";
import Button from "@/components/ui/button";
import SectionHeader from "@/components/profile/section-header";
import { useClientProfile } from "@/components/client/use-client-profile";

/** Sub-pantalla "Mi perfil" del cliente: datos personales. */
const ClientProfileInfo: React.FC = () => {
  const {
    firstname,
    setFirstname,
    lastname,
    setLastname,
    phone,
    setPhone,
    cityUuid,
    onCityChange,
    municipalityUuid,
    setMunicipalityUuid,
    cityOptions,
    muniOptions,
    photoUrl,
    uploadingPhoto,
    handlePhoto,
    initials,
    savingInfo,
    saveInfo,
  } = useClientProfile();

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <StatusBar style="dark" />
      <KeyboardAwareScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 20 }}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        extraScrollHeight={20}
      >
        <SectionHeader
          title="Mi perfil"
          subtitle="Actualice sus datos personales y su ubicación."
        />
        <View className="gap-4">
          {/* Foto de perfil */}
          <View className="flex-row items-center gap-5">
            <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-mist">
              {photoUrl ? (
                <Image source={photoUrl} style={{ width: 80, height: 80 }} />
              ) : (
                <Text className="font-display text-xl text-ink/40">
                  {initials || "?"}
                </Text>
              )}
            </View>
            <View className="flex-1">
              <Button
                variant="secondary"
                size="md"
                loading={uploadingPhoto}
                loadingText="Subiendo…"
                onPress={handlePhoto}
              >
                <Camera color="#1e1b2e" size={16} />
                <Text className="font-sans text-base font-bold text-ink">
                  Cambiar foto
                </Text>
              </Button>
              <Text className="mt-1.5 font-sans text-xs text-ink/55">
                JPG o PNG, máx 5MB.
              </Text>
            </View>
          </View>

          <TextField label="Nombre" value={firstname} onChangeText={setFirstname} />
          <TextField label="Apellido" value={lastname} onChangeText={setLastname} />
          <TextField
            label="Teléfono"
            placeholder="8888 7777"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <Combobox
            label="Departamento"
            placeholder="Seleccione su departamento"
            options={cityOptions}
            value={cityUuid}
            onChange={(v) => onCityChange(v as string)}
          />
          <Combobox
            label="Municipio"
            placeholder={cityUuid ? "Seleccione su municipio" : "Elija un departamento primero"}
            options={muniOptions}
            value={municipalityUuid}
            onChange={(v) => setMunicipalityUuid(v as string)}
            isDisabled={!cityUuid}
          />
          <Button
            fullWidth
            loading={savingInfo}
            loadingText="Guardando…"
            onPress={saveInfo}
          >
            Guardar cambios
          </Button>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default ClientProfileInfo;
