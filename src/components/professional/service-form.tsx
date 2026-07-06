import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { View, Text, Pressable, TextInput } from "@/tw";
import { SERVICE_PRICE_TYPES } from "@/utils/data";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import Combobox from "@/components/ui/combobox";
import Switch from "@/components/ui/switch";
import ScheduleEditor from "@/components/professional/schedule-editor";
import ServiceAttributesForm from "@/components/professional/service-attributes-form";
import { useServiceForm } from "@/components/professional/use-service-form";

/** Formulario para publicar/editar un servicio (pantalla completa en móvil). */
const ServiceForm: React.FC = () => {
  const router = useRouter();
  const {
    isEdit,
    title,
    setTitle,
    description,
    setDescription,
    priceType,
    setPriceType,
    basePrice,
    setBasePrice,
    isActive,
    setIsActive,
    schedules,
    setSchedules,
    coverageUuids,
    setCoverageUuids,
    workUuid,
    handleWorkChange,
    attrValues,
    setAttrValues,
    saving,
    needsPrice,
    workOptions,
    coverageOptions,
    handleSubmit,
  } = useServiceForm();

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <View className="px-5 pt-2">
        <Pressable
          onPress={() => router.back()}
          className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
        >
          <ArrowLeft color="#1e1b2e" size={18} />
          <Text className="font-sans text-sm font-bold text-ink">Mis servicios</Text>
        </Pressable>
      </View>

      <KeyboardAwareScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        extraScrollHeight={20}
      >
        <Text className="font-display text-3xl text-ink">
          {isEdit ? "Editar servicio" : "Publicar servicio"}
        </Text>

        <TextField
          label="Título"
          placeholder="Ej. Instalación de tuberías"
          value={title}
          onChangeText={setTitle}
        />

        <Combobox
          label="Oficio"
          options={workOptions}
          value={workUuid}
          onChange={(v) => handleWorkChange(v as string)}
          placeholder="Seleccione el oficio de este servicio"
        />

        <Combobox
          label="Tipo de precio"
          options={SERVICE_PRICE_TYPES}
          value={priceType}
          onChange={(v) => setPriceType(v as string)}
        />

        {needsPrice ? (
          <TextField
            label="Precio base (C$)"
            keyboardType="numeric"
            placeholder="0"
            value={basePrice}
            onChangeText={setBasePrice}
          />
        ) : null}

        <View>
          <Text className="mb-1.5 font-sans text-sm font-medium text-ink">
            Descripción
          </Text>
          <TextInput
            multiline
            placeholder="Describa qué incluye el servicio."
            placeholderTextColor="#1e1b2e66"
            value={description}
            onChangeText={setDescription}
            className="min-h-[88px] rounded-2xl border border-ink/20 bg-white px-4 py-3 font-sans text-base text-ink"
            style={{ textAlignVertical: "top" }}
          />
        </View>

        {/* Atributos del oficio */}
        <ServiceAttributesForm
          workUuid={workUuid || undefined}
          value={attrValues}
          onChange={setAttrValues}
        />

        {/* Cobertura */}
        <View>
          <Text className="mb-1.5 font-sans text-sm font-medium text-ink">
            Zonas de este servicio{" "}
            <Text className="font-normal text-ink/45">(opcional)</Text>
          </Text>
          {coverageOptions.length > 0 ? (
            <Combobox
              label="Zonas"
              hideLabel
              isMulti
              options={coverageOptions}
              value={coverageUuids}
              onChange={(v) => setCoverageUuids(v as string[])}
              placeholder="Todas sus zonas"
            />
          ) : (
            <Text className="font-sans text-xs text-ink/55">
              Defina sus zonas en Perfil → Cobertura para limitar este servicio.
            </Text>
          )}
        </View>

        {/* Horario */}
        <View>
          <Text className="mb-1.5 font-sans text-sm font-medium text-ink">
            Horario de atención
          </Text>
          <ScheduleEditor value={schedules} onChange={setSchedules} />
        </View>

        {isEdit ? (
          <Switch
            label="Servicio activo"
            description="Solo los servicios activos aparecen en las búsquedas."
            checked={isActive}
            onChange={setIsActive}
          />
        ) : null}

        <Button
          fullWidth
          loading={saving}
          loadingText={isEdit ? "Guardando…" : "Publicando…"}
          onPress={handleSubmit}
        >
          {isEdit ? "Guardar cambios" : "Publicar servicio"}
        </Button>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default ServiceForm;
