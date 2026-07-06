import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { Controller, useForm } from "react-hook-form";
import { View, Text, Link } from "@/tw";
import TextField from "@/components/ui/text-field";
import Button from "@/components/ui/button";
import { useAuth } from "@/context/auth";
import type { LoginInput } from "@/graphql/types";

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const { control, handleSubmit } = useForm<LoginInput>({
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginInput) => {
    setSubmitting(true);
    setFormError(null);
    const res = await signIn(data);
    setSubmitting(false);
    if (res.error) setFormError(res.message ?? "No se pudo iniciar sesión.");
  };

  return (
    <SafeAreaView className="flex-1 bg-white" style={{ flex: 1 }}>
      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: "center" }}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        extraScrollHeight={20}
      >
        <View className="self-start rounded-lg bg-coral px-3 py-1">
          <Text className="font-sans text-sm font-medium text-white">
            Iniciar sesión
          </Text>
        </View>
        <Text className="mt-4 font-display text-3xl text-ink">
          Bienvenido de vuelta
        </Text>
        <Text className="mt-2 font-sans text-base text-ink/70">
          Ingresá a tu cuenta para seguir donde lo dejaste.
        </Text>

        <View className="mt-8 gap-4">
          <Controller
            control={control}
            name="email"
            rules={{
              required: "El correo electrónico es obligatorio",
              pattern: {
                value: EMAIL_PATTERN,
                message: "Dirección de correo inválida",
              },
            }}
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <TextField
                label="Correo electrónico"
                placeholder="tu@correo.com"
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
            rules={{ required: "La contraseña es obligatoria" }}
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <TextField
                label="Contraseña"
                placeholder="••••••••"
                isPassword
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={fieldState.error?.message}
              />
            )}
          />

          {formError && (
            <Text className="font-sans text-sm text-destructive">{formError}</Text>
          )}

          <Button
            fullWidth
            loading={submitting}
            loadingText="Entrando…"
            onPress={handleSubmit(onSubmit)}
          >
            Entrar
          </Button>
        </View>

        <View className="mt-6 flex-row items-center justify-center gap-1">
          <Text className="font-sans text-sm text-ink/60">¿No tenés cuenta?</Text>
          <Link href="/register" className="font-sans text-sm font-bold text-coral">
            Registrate
          </Link>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
