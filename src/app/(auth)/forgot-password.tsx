import React from "react";
import { useRouter } from "expo-router";
import { useMutation } from "@apollo/client";
import { View, Text, Link, Pressable } from "@/tw";
import TextField from "@/components/ui/text-field";
import Button from "@/components/ui/button";
import AuthScreen from "@/components/auth/auth-screen";
import { useToast } from "@/context/toast";
import { friendlyError } from "@/lib/errors";
import { REQUEST_PASSWORD_RESET, RESET_PASSWORD } from "@/utils/querys";

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

/** Restablecer contraseña: paso 1 correo, paso 2 código + nueva contraseña. */
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = React.useState<"email" | "code" | "done">("email");
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const [requestReset, { loading: requesting }] = useMutation(
    REQUEST_PASSWORD_RESET,
  );
  const [resetPassword, { loading: resetting }] = useMutation(RESET_PASSWORD);

  const sendCode = async () => {
    setError(null);
    if (!EMAIL_PATTERN.test(email)) {
      setError("Ingrese un correo válido.");
      return;
    }
    try {
      await requestReset({ variables: { email: email.trim() } });
      setStep("code");
      toast.success("Código enviado");
    } catch (e: any) {
      setError(friendlyError(e, "No se pudo enviar el código."));
    }
  };

  const confirmReset = async () => {
    setError(null);
    if (code.trim().length < 6) {
      setError("Ingrese el código de 6 dígitos.");
      return;
    }
    if (password.length < 8) {
      setError("La contraseña debe tener mínimo 8 caracteres.");
      return;
    }
    try {
      await resetPassword({
        variables: { email: email.trim(), code: code.trim(), newPassword: password },
      });
      setStep("done");
      toast.success("Contraseña actualizada");
    } catch (e: any) {
      setError(friendlyError(e, "No se pudo restablecer la contraseña."));
    }
  };

  return (
    <AuthScreen>
      {step === "done" ? (
        <>
          <Text className="text-center font-display text-3xl text-ink">
            Contraseña actualizada
          </Text>
          <Text className="mt-2 text-center font-sans text-base text-ink/60">
            Ya puede iniciar sesión con su nueva contraseña.
          </Text>
          <Button className="mt-8" fullWidth onPress={() => router.replace("/login")}>
            Iniciar sesión
          </Button>
        </>
      ) : step === "email" ? (
        <>
          <Text className="text-center font-display text-3xl text-ink">
            ¿Olvidó su contraseña?
          </Text>
          <Text className="mt-2 text-center font-sans text-base text-ink/60">
            Ingrese el correo de su cuenta y le enviaremos un código para
            restablecerla.
          </Text>
          <View className="mt-8 gap-4">
            <TextField
              label="Correo electrónico"
              placeholder="correo@ejemplo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChangeText={setEmail}
              error={error ?? undefined}
            />
            <Button
              fullWidth
              loading={requesting}
              loadingText="Enviando…"
              onPress={sendCode}
            >
              Enviar código
            </Button>
          </View>
          <View className="mt-8 flex-row items-center justify-center gap-1">
            <Text className="font-sans text-sm text-ink/60">¿Ya la recordó?</Text>
            <Link href="/login" className="font-sans text-sm font-bold text-coral">
              Inicie sesión
            </Link>
          </View>
        </>
      ) : (
        <>
          <Text className="text-center font-display text-3xl text-ink">
            Ingrese el código
          </Text>
          <Text className="mt-2 text-center font-sans text-base text-ink/60">
            Enviamos un código de 6 dígitos a {email}. Ingréselo y defina su nueva
            contraseña.
          </Text>
          <View className="mt-8 gap-4">
            <TextField
              label="Código"
              placeholder="000000"
              keyboardType="number-pad"
              maxLength={6}
              value={code}
              onChangeText={setCode}
            />
            <TextField
              label="Nueva contraseña"
              placeholder="••••••••"
              isPassword
              helper="Mínimo 8 caracteres."
              value={password}
              onChangeText={setPassword}
              error={error ?? undefined}
            />
            <Button
              fullWidth
              loading={resetting}
              loadingText="Guardando…"
              onPress={confirmReset}
            >
              Restablecer contraseña
            </Button>
            <Pressable onPress={sendCode} className="items-center py-1 active:opacity-70">
              <Text className="font-sans-medium text-sm text-coral">
                Reenviar código
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </AuthScreen>
  );
}
