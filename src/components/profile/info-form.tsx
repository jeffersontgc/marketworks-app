import React from "react";
import { Controller } from "react-hook-form";
import { Camera, MapPin, CheckCircle2, Navigation } from "lucide-react-native";
import { View, Text, TextInput } from "@/tw";
import { Image } from "@/tw/image";
import { LANGUAGES } from "@/utils/data";
import TextField from "@/components/ui/text-field";
import Combobox from "@/components/ui/combobox";
import Switch from "@/components/ui/switch";
import Button from "@/components/ui/button";
import Check from "@/components/ui/check";
import { useInfoForm } from "@/components/profile/use-info-form";

/** Formulario de perfil (port de `components/profile/info-form.tsx`). */
const InfoForm: React.FC = () => {
  const {
    user,
    loading,
    control,
    onSubmit,
    saving,
    photoUrl,
    uploadingPhoto,
    handlePhoto,
    workTypeUuid,
    setWorkTypeUuid,
    cityUuid,
    setCityUuid,
    municipalityUuid,
    setMunicipalityUuid,
    handlesEmergencies,
    setHandlesEmergencies,
    isBilingual,
    setIsBilingual,
    languages,
    setLanguages,
    location,
    locating,
    captureLocation,
    workOptions,
    cityOptions,
    muniOptions,
    initials,
  } = useInfoForm();

  return (
    <View className="gap-5">
      {/* Información personal */}
      <View className="gap-5 rounded-3xl bg-white p-6">
        <Text className="font-sans text-lg font-bold text-ink">
          Información personal
        </Text>

        <View className="flex-row items-center gap-5">
          <View className="relative">
            <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-mist">
              {photoUrl ? (
                <Image source={photoUrl} style={{ width: 80, height: 80 }} />
              ) : (
                <Text className="font-display text-xl text-ink/40">
                  {initials || "?"}
                </Text>
              )}
            </View>
            <View className="absolute -bottom-1.5 -right-1.5 rounded-full bg-white p-0.5">
              <Check verified={!!user?.isVerified} size="sm" />
            </View>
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

        <Controller
          control={control}
          name="firstname"
          rules={{ required: "El nombre es obligatorio" }}
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label="Nombre"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="lastname"
          rules={{ required: "El apellido es obligatorio" }}
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <TextField
              label="Apellido"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="phone"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextField
              label="Teléfono"
              placeholder="+505 8888 8888"
              keyboardType="phone-pad"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />

        <Combobox
          label="Idiomas"
          isMulti
          options={LANGUAGES}
          value={languages}
          onChange={(v) => setLanguages(v as string[])}
          placeholder="Agrega uno o varios"
        />

        <Controller
          control={control}
          name="description"
          render={({ field: { value, onChange } }) => (
            <View>
              <Text className="mb-1.5 font-sans text-sm font-medium text-ink">
                Descripción
              </Text>
              <TextInput
                multiline
                placeholder="Cuéntales a los clientes sobre tu experiencia y servicios."
                placeholderTextColor="#1e1b2e66"
                value={value}
                onChangeText={onChange}
                className="min-h-[96px] rounded-2xl border border-ink/20 bg-white px-4 py-3 font-sans text-base text-ink"
                style={{ textAlignVertical: "top" }}
              />
            </View>
          )}
        />
      </View>

      {/* Oficio y ubicación */}
      <View className="gap-5 rounded-3xl bg-white p-6">
        <Text className="font-sans text-lg font-bold text-ink">
          Oficio y ubicación
        </Text>

        <Combobox
          label="Oficio principal"
          placeholder="Selecciona tu oficio"
          options={workOptions}
          value={workTypeUuid}
          onChange={(v) => setWorkTypeUuid(v as string)}
        />
        <Combobox
          label="Departamento"
          placeholder="Selecciona"
          options={cityOptions}
          value={cityUuid}
          onChange={(v) => {
            setCityUuid(v as string);
            setMunicipalityUuid("");
          }}
        />
        <Combobox
          label="Municipio"
          placeholder={cityUuid ? "Selecciona" : "Elige un departamento primero"}
          options={muniOptions}
          value={municipalityUuid}
          onChange={(v) => setMunicipalityUuid(v as string)}
          isDisabled={!cityUuid}
        />

        {/* Ubicación precisa (GPS) */}
        <View className="flex-row items-center justify-between gap-3 rounded-2xl border border-ink/10 p-4">
          <View className="flex-1 flex-row items-start gap-3">
            <View
              className={`h-10 w-10 items-center justify-center rounded-xl ${
                location ? "bg-coral" : "bg-mist"
              }`}
            >
              {location ? (
                <CheckCircle2 color="#ffffff" size={20} />
              ) : (
                <MapPin color="#1e1b2e80" size={20} />
              )}
            </View>
            <View className="flex-1">
              <Text className="font-sans text-sm font-medium text-ink">
                Ubicación precisa
              </Text>
              <Text className="font-sans text-xs text-ink/55">
                {location
                  ? "Tu ubicación está guardada. Mejora la cercanía en las búsquedas."
                  : "Compártela para que te encuentren clientes cercanos."}
              </Text>
            </View>
          </View>
          <Button
            variant="secondary"
            loading={locating}
            loadingText="Obteniendo…"
            onPress={captureLocation}
          >
            <Navigation color="#1e1b2e" size={16} />
            <Text className="font-sans text-sm font-bold text-ink">
              {location ? "Actualizar" : "Usar mi ubicación"}
            </Text>
          </Button>
        </View>
      </View>

      {/* Preferencias */}
      <View className="gap-4 rounded-3xl bg-white p-6">
        <Text className="font-sans text-lg font-bold text-ink">Preferencias</Text>
        <Switch
          label="Atiendo emergencias"
          description="Aparecerás en búsquedas de servicios urgentes."
          checked={handlesEmergencies}
          onChange={setHandlesEmergencies}
        />
        <Switch
          label="Soy bilingüe"
          description="Indica que atiendes en más de un idioma."
          checked={isBilingual}
          onChange={setIsBilingual}
        />
      </View>

      <Button
        fullWidth
        size="lg"
        loading={saving || loading}
        loadingText="Guardando…"
        onPress={onSubmit}
      >
        Guardar cambios
      </Button>
    </View>
  );
};

export default InfoForm;
