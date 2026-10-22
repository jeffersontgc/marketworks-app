import React from "react";
import { ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Wrench,
  Coins,
  Clock,
  ToggleRight,
  ImagePlus,
  Tag,
} from "lucide-react-native";
import { View, Text, Pressable, TextInput } from "@/tw";
import { SERVICE_PRICE_TYPES } from "@/utils/data";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import Combobox from "@/components/ui/combobox";
import Switch from "@/components/ui/switch";
import FormSection from "@/components/ui/form-section";
import ServicePhoto from "@/components/ui/service-photo";
import ScheduleEditor from "@/components/professional/schedule-editor";
import ServiceAttributesForm from "@/components/professional/service-attributes-form";
import DateTimeField from "@/components/professional/datetime-field";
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
    photo,
    uploadingPhoto,
    pickPhoto,
    removePhoto,
    priceType,
    setPriceType,
    basePrice,
    setBasePrice,
    promoEnabled,
    setPromoEnabled,
    promoPrice,
    setPromoPrice,
    promoStart,
    setPromoStart,
    promoEnd,
    setPromoEnd,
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
    <SafeAreaView
      className="flex-1 bg-cloud"
      style={{ flex: 1 }}
      edges={["top"]}
    >
      <View className="px-5 pt-2">
        <Pressable
          onPress={() => router.back()}
          className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
        >
          <ArrowLeft color="#1e1b2e" size={18} />
          <Text className="font-sans text-sm font-bold text-ink">
            Mis servicios
          </Text>
        </Pressable>
      </View>

      <KeyboardAwareScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        extraScrollHeight={20}
      >
        <View className="gap-1">
          <Text className="font-display text-3xl text-ink">
            {isEdit ? "Editar servicio" : "Publicar servicio"}
          </Text>
          <Text className="font-sans text-base text-ink/65">
            {isEdit
              ? "Actualice los detalles de su servicio."
              : "Complete los datos para que los clientes lo encuentren."}
          </Text>
        </View>

        {/* Información básica */}
        <FormSection icon={Wrench} title="Información básica">
          {/* Banner (opcional) */}
          <View>
            <Text className="mb-2 font-sans-medium text-sm text-ink">
              Banner <Text className="font-sans text-ink/45">(opcional)</Text>
            </Text>
            <Pressable
              onPress={pickPhoto}
              disabled={uploadingPhoto}
              className="w-full overflow-hidden rounded-2xl border-2 border-ink/10 active:opacity-90"
              style={{ aspectRatio: 16 / 9 }}
            >
              <ServicePhoto uri={photo} fill />
              <View className="absolute inset-x-0 bottom-0 flex-row items-center justify-center gap-2 bg-black/45 py-2.5">
                {uploadingPhoto ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <ImagePlus color="#ffffff" size={16} />
                )}
                <Text className="font-sans-bold text-sm text-white">
                  {uploadingPhoto
                    ? "Subiendo…"
                    : photo
                      ? "Cambiar banner"
                      : "Subir banner"}
                </Text>
              </View>
            </Pressable>
            {photo ? (
              <Pressable
                onPress={removePhoto}
                className="mt-2 self-start active:opacity-70"
              >
                <Text className="font-sans-medium text-sm text-destructive">
                  Quitar banner
                </Text>
              </Pressable>
            ) : null}
          </View>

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
          <View>
            <Text className="mb-2 font-sans-medium text-sm text-ink">
              Descripción
            </Text>
            <TextInput
              multiline
              placeholder="Describa qué incluye el servicio."
              placeholderTextColor="#1e1b2e59"
              value={description}
              onChangeText={setDescription}
              className="min-h-[100px] rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 font-sans text-base leading-5 text-ink"
              style={{ textAlignVertical: "top" }}
            />
          </View>
        </FormSection>

        {/* Atributos del oficio (bloque propio con medidor) */}
        <ServiceAttributesForm
          workUuid={workUuid || undefined}
          value={attrValues}
          onChange={setAttrValues}
        />

        {/* Precio */}
        <FormSection icon={Coins} title="Precio">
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
        </FormSection>

        {/* Promoción */}
        <FormSection icon={Tag} title="Promoción">
          {needsPrice ? (
            <>
              <Switch
                label="Habilitar promoción"
                description="Precio con descuento por tiempo limitado."
                checked={promoEnabled}
                onChange={setPromoEnabled}
              />
              {promoEnabled ? (
                <>
                  <TextField
                    label="Precio promocional (C$)"
                    keyboardType="numeric"
                    placeholder="0"
                    helper="Debe ser menor al precio base."
                    value={promoPrice}
                    onChangeText={setPromoPrice}
                  />
                  <DateTimeField
                    label="Inicio de la promoción"
                    value={promoStart}
                    onChange={setPromoStart}
                    minimumDate={new Date()}
                  />
                  <DateTimeField
                    label="Fin de la promoción"
                    value={promoEnd}
                    onChange={setPromoEnd}
                    minimumDate={promoStart ?? new Date()}
                  />
                </>
              ) : null}
            </>
          ) : (
            <Text className="font-sans text-xs text-ink/55">
              Defina un precio base (no “A convenir”) para poder crear una
              promoción.
            </Text>
          )}
        </FormSection>

        {/* Cobertura y horario */}
        <FormSection icon={Clock} title="Cobertura y horario">
          <View>
            <Text className="mb-2 font-sans-medium text-sm text-ink">
              Zonas de este servicio{" "}
              <Text className="font-sans text-ink/45">(opcional)</Text>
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
                Defina sus zonas en Perfil → Cobertura para limitar este
                servicio.
              </Text>
            )}
          </View>
          <View>
            <Text className="mb-2 font-sans-medium text-sm text-ink">
              Horario de atención
            </Text>
            <ScheduleEditor value={schedules} onChange={setSchedules} />
          </View>
        </FormSection>

        {/* Estado (solo al editar) */}
        {isEdit ? (
          <FormSection icon={ToggleRight} title="Estado del servicio">
            <Switch
              label="Servicio activo"
              description="Solo los servicios activos aparecen en las búsquedas."
              checked={isActive}
              onChange={setIsActive}
            />
          </FormSection>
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
