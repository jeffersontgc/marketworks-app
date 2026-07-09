import React from "react";
import { Controller, useForm } from "react-hook-form";
import { useQuery } from "@apollo/client";
import { View, Text, Link } from "@/tw";
import TextField from "@/components/ui/text-field";
import Button from "@/components/ui/button";
import AuthScreen from "@/components/auth/auth-screen";
import Combobox from "@/components/ui/combobox";
import Switch from "@/components/ui/switch";
import LocationField from "@/components/auth/location-field";
import RegionFields from "@/components/auth/region-fields";
import VerificationPremiumCard from "@/components/professional/verification-premium-card";
import { useAuth } from "@/context/auth";
import { WORKS } from "@/utils/querys";
import { LANGUAGES } from "@/utils/data";
import type { LatLng } from "@/graphql/types";

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

interface FormValues {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  password: string;
}

const ProfessionalRegisterForm: React.FC = () => {
  const { signUpProfessional } = useAuth();
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [location, setLocation] = React.useState<LatLng | null>(null);
  const [locationError, setLocationError] = React.useState(false);
  const [cityUuid, setCityUuid] = React.useState("");
  const [municipalityUuid, setMunicipalityUuid] = React.useState("");
  const [regionError, setRegionError] = React.useState<{
    city?: string;
    municipality?: string;
  }>({});
  const [workTypeUuid, setWorkTypeUuid] = React.useState("");
  const [languages, setLanguages] = React.useState<string[]>([]);
  const [isBilingual, setIsBilingual] = React.useState(false);
  const [handlesEmergencies, setHandlesEmergencies] = React.useState(false);

  const { data: worksData } = useQuery(WORKS, { fetchPolicy: "cache-first" });
  const workOptions = (worksData?.works?.data ?? []).map(
    (w: { uuid: string; name: string }) => ({ value: w.uuid, label: w.name }),
  );

  const { control, handleSubmit } = useForm<FormValues>({
    defaultValues: { firstname: "", lastname: "", email: "", phone: "", password: "" },
  });

  const onSubmit = async (data: FormValues) => {
    const region = {
      city: cityUuid ? undefined : "Seleccione su departamento",
      municipality: municipalityUuid ? undefined : "Seleccione su municipio",
    };
    setRegionError(region);
    if (!location) setLocationError(true);
    if (!location || region.city || region.municipality) return;

    setSubmitting(true);
    setFormError(null);
    const res = await signUpProfessional({
      ...data,
      location,
      cityUuid,
      municipalityUuid,
      workTypeUuid: workTypeUuid || null,
      languages,
      isBilingual,
      handlesEmergencies,
    });
    setSubmitting(false);
    if (res.error) setFormError(res.message ?? "No pudimos crear su cuenta.");
  };

  return (
    <AuthScreen scroll>
      <Text className="text-center font-display text-3xl text-ink">
        Cree su perfil
      </Text>
      <Text className="mt-2 text-center font-sans text-base text-ink/60">
        Complete su información para destacar y recibir más solicitudes.
      </Text>

      <View className="mt-8 gap-4">
          <Controller
            control={control}
            name="firstname"
            rules={{ required: "El nombre es obligatorio" }}
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <TextField
                label="Nombre"
                placeholder="Juan"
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
                placeholder="Pérez"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="email"
            rules={{
              required: "El correo electrónico es obligatorio",
              pattern: { value: EMAIL_PATTERN, message: "Correo inválido" },
            }}
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <TextField
                label="Correo electrónico"
                placeholder="correo@ejemplo.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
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
            rules={{ required: "El número telefónico es obligatorio" }}
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <TextField
                label="Teléfono"
                placeholder="+505 8888 8888"
                keyboardType="phone-pad"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            rules={{
              required: "La contraseña es obligatoria",
              minLength: { value: 8, message: "La contraseña debe tener mínimo 8 caracteres" },
            }}
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <TextField
                label="Contraseña"
                placeholder="••••••••"
                isPassword
                helper="Mínimo 8 caracteres."
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={fieldState.error?.message}
              />
            )}
          />

          <Combobox
            label="Oficio principal"
            options={workOptions}
            value={workTypeUuid}
            onChange={(v) => setWorkTypeUuid(v as string)}
            placeholder="Seleccione su oficio"
          />
          <Combobox
            label="Idiomas"
            isMulti
            options={LANGUAGES}
            value={languages}
            onChange={(v) => setLanguages(v as string[])}
            placeholder="Agregue uno o varios"
          />

          <View className="gap-3 rounded-2xl border border-ink/10 p-4">
            <Switch label="Soy bilingüe" checked={isBilingual} onChange={setIsBilingual} />
            <Switch
              label="Atiendo emergencias"
              checked={handlesEmergencies}
              onChange={setHandlesEmergencies}
            />
          </View>

          <RegionFields
            cityUuid={cityUuid}
            municipalityUuid={municipalityUuid}
            onCityChange={(v) => {
              setCityUuid(v);
              setMunicipalityUuid(""); // el municipio depende de la ciudad
              setRegionError((e) => ({ ...e, city: undefined }));
            }}
            onMunicipalityChange={(v) => {
              setMunicipalityUuid(v);
              setRegionError((e) => ({ ...e, municipality: undefined }));
            }}
            cityError={regionError.city}
            municipalityError={regionError.municipality}
          />

          <LocationField
            value={location}
            error={locationError}
            onChange={(loc) => {
              setLocation(loc);
              setLocationError(false);
            }}
          />

          <VerificationPremiumCard />

          {formError ? (
            <Text className="font-sans text-sm text-destructive">{formError}</Text>
          ) : null}

          <Button
            fullWidth
            loading={submitting}
            loadingText="Creando perfil…"
            onPress={handleSubmit(onSubmit)}
          >
            Crear perfil de profesional
          </Button>
        </View>

        <Text className="mt-4 text-center font-sans text-sm text-ink/55">
          Cree su perfil gratis · Sin comisión por trabajo
        </Text>
        <View className="mt-6 flex-row items-center justify-center gap-1">
          <Text className="font-sans text-sm text-ink/70">¿Ya tiene cuenta?</Text>
          <Link href="/login" className="font-sans text-sm font-bold text-coral">
            Inicie sesión
          </Link>
        </View>
    </AuthScreen>
  );
};

export default ProfessionalRegisterForm;
