import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { Controller, useForm } from "react-hook-form";
import { View, Text, Link } from "@/tw";
import TextField from "@/components/ui/text-field";
import Button from "@/components/ui/button";
import LocationField from "@/components/auth/location-field";
import { useAuth } from "@/context/auth";
import type { LatLng } from "@/graphql/types";

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

interface FormValues {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
}

const ClientRegisterForm: React.FC = () => {
  const { signUpClient } = useAuth();
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [location, setLocation] = React.useState<LatLng | null>(null);
  const [locationError, setLocationError] = React.useState(false);

  const { control, handleSubmit } = useForm<FormValues>({
    defaultValues: { firstname: "", lastname: "", email: "", password: "" },
  });

  const onSubmit = async (data: FormValues) => {
    if (!location) {
      setLocationError(true);
      return;
    }
    setSubmitting(true);
    setFormError(null);
    const res = await signUpClient({ ...data, location });
    setSubmitting(false);
    if (res.error) setFormError(res.message ?? "No pudimos crear tu cuenta.");
  };

  return (
    <SafeAreaView className="flex-1 bg-white" style={{ flex: 1 }}>
      <KeyboardAwareScrollView
        contentContainerStyle={{ padding: 24 }}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        extraScrollHeight={20}
      >
        <View className="self-start rounded-lg bg-coral px-3 py-1">
          <Text className="font-sans text-sm font-medium text-white">Cliente</Text>
        </View>
        <Text className="mt-4 font-display text-3xl text-ink">Crea tu cuenta</Text>
        <Text className="mt-2 font-sans text-base text-ink/70">
          Encontrá y contratá profesionales de confianza cerca tuyo.
        </Text>

        <View className="mt-6 gap-4">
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
              pattern: { value: EMAIL_PATTERN, message: "Dirección de correo inválida" },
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

          <LocationField
            value={location}
            error={locationError}
            onChange={(loc) => {
              setLocation(loc);
              setLocationError(false);
            }}
          />

          {formError ? (
            <Text className="font-sans text-sm text-destructive">{formError}</Text>
          ) : null}

          <Button
            fullWidth
            loading={submitting}
            loadingText="Creando cuenta…"
            onPress={handleSubmit(onSubmit)}
          >
            Crear cuenta de cliente
          </Button>
        </View>

        <Text className="mt-4 text-center font-sans text-sm text-ink/55">
          Gratis para clientes · Sin tarjeta de crédito
        </Text>
        <View className="mt-6 flex-row items-center justify-center gap-1">
          <Text className="font-sans text-sm text-ink/70">¿Ya tenés cuenta?</Text>
          <Link href="/login" className="font-sans text-sm font-bold text-coral">
            Iniciá sesión
          </Link>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default ClientRegisterForm;
