import React from "react";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Check } from "lucide-react-native";
import { View, Text, Link, Pressable } from "@/tw";
import TextField from "@/components/ui/text-field";
import Button from "@/components/ui/button";
import AuthScreen from "@/components/auth/auth-screen";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { useGoogleIdToken, googleAvailable } from "@/lib/google-auth";
import type { LoginInput } from "@/graphql/types";

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default function LoginScreen() {
  const { signIn, signInWithGoogle } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [submitting, setSubmitting] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [remember, setRemember] = React.useState(true);

  const { control, handleSubmit } = useForm<LoginInput>({
    defaultValues: { email: "", password: "" },
  });

  const [request, response, promptAsync] = useGoogleIdToken();

  // Al volver del consentimiento de Google, intercambiamos el idToken por sesión.
  React.useEffect(() => {
    if (response?.type !== "success") return;
    const idToken = response.params?.id_token;
    if (!idToken) return;
    (async () => {
      setGoogleLoading(true);
      setFormError(null);
      const res = await signInWithGoogle(idToken);
      setGoogleLoading(false);
      if (res.error) setFormError(res.message ?? "No se pudo entrar con Google.");
    })();
  }, [response, signInWithGoogle]);

  const onSubmit = async (data: LoginInput) => {
    setSubmitting(true);
    setFormError(null);
    const res = await signIn(data);
    setSubmitting(false);
    if (res.error) setFormError(res.message ?? "No se pudo iniciar sesión.");
  };

  const handleGoogle = () => {
    if (!googleAvailable) {
      toast.info("Reconstruya la app (con expo-auth-session) para usar Google.");
      return;
    }
    if (!request) return;
    void promptAsync();
  };

  return (
    <AuthScreen>
      <Text className="text-center font-display text-3xl text-ink">
        Bienvenido de vuelta
      </Text>
      <Text className="mt-2 text-center font-sans text-base text-ink/60">
        Inicie sesión para continuar.
      </Text>

      <View className="mt-8 gap-4">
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

        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => setRemember((r) => !r)}
            className="flex-row items-center gap-2 active:opacity-70"
          >
            <View
              className={`h-5 w-5 items-center justify-center rounded-md border-2 ${
                remember ? "border-coral bg-coral" : "border-ink/25"
              }`}
            >
              {remember ? <Check color="#ffffff" size={14} /> : null}
            </View>
            <Text className="font-sans text-sm text-ink/70">Recordarme</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/forgot-password")}
            className="active:opacity-70"
          >
            <Text className="font-sans-medium text-sm text-coral">
              ¿Olvidó su contraseña?
            </Text>
          </Pressable>
        </View>

        {formError && (
          <Text className="font-sans text-sm text-destructive">{formError}</Text>
        )}

        <Button
          fullWidth
          loading={submitting}
          loadingText="Ingresando…"
          onPress={handleSubmit(onSubmit)}
        >
          Ingresar
        </Button>

        <View className="my-2 flex-row items-center gap-3">
          <View className="h-px flex-1 bg-ink/10" />
          <Text className="font-sans text-xs text-ink/45">o continúe con</Text>
          <View className="h-px flex-1 bg-ink/10" />
        </View>

        <Pressable
          onPress={handleGoogle}
          disabled={googleLoading || (googleAvailable && !request)}
          className={`flex-row items-center justify-center gap-3 rounded-2xl border-2 border-ink/10 bg-white py-3.5 active:bg-cloud ${
            googleLoading || (googleAvailable && !request) ? "opacity-60" : ""
          }`}
        >
          <View className="h-6 w-6 items-center justify-center rounded-full border border-ink/10">
            <Text className="font-display text-base text-[#4285F4]">G</Text>
          </View>
          <Text className="font-sans-bold text-base text-ink">
            {googleLoading ? "Conectando…" : "Continuar con Google"}
          </Text>
        </Pressable>
      </View>

      <View className="mt-8 flex-row items-center justify-center gap-1">
        <Text className="font-sans text-sm text-ink/60">¿No tiene cuenta?</Text>
        <Link href="/register" className="font-sans text-sm font-bold text-coral">
          Regístrese
        </Link>
      </View>
    </AuthScreen>
  );
}
