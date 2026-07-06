import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useRouter } from "expo-router";
import { useMutation } from "@apollo/client";
import { ArrowLeft } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import TextField from "@/components/ui/text-field";
import Button from "@/components/ui/button";
import AuthBrand from "@/components/auth/auth-brand";
import { REQUEST_PASSWORD_RESET, RESET_PASSWORD } from "@/utils/querys";

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

/** Restablecer contraseña: paso 1 correo, paso 2 código + nueva contraseña. */
export default function ForgotPasswordScreen() {
  const router = useRouter();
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
    } catch (e: any) {
      setError(e.message ?? "No se pudo enviar el código.");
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
    } catch (e: any) {
      setError(e.message ?? "No se pudo restablecer la contraseña.");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white" style={{ flex: 1 }}>
      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 24 }}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        extraScrollHeight={20}
      >
        <Pressable
          onPress={() => router.back()}
          className="mb-6 h-10 w-10 items-center justify-center rounded-full bg-cloud active:opacity-70"
        >
          <ArrowLeft color="#1e1b2e" size={20} />
        </Pressable>

        <AuthBrand />

        {step === "done" ? (
          <View className="mt-8 rounded-[2rem] border border-ink/10 bg-cloud p-6">
            <Text className="font-display text-2xl text-ink">
              Contraseña actualizada
            </Text>
            <Text className="mt-2 font-sans text-sm text-ink/65">
              Ya puede iniciar sesión con su nueva contraseña.
            </Text>
            <Button className="mt-5" fullWidth onPress={() => router.replace("/login")}>
              Iniciar sesión
            </Button>
          </View>
        ) : step === "email" ? (
          <>
            <Text className="mt-8 font-display text-3xl text-ink">
              ¿Olvidó su contraseña?
            </Text>
            <Text className="mt-2 font-sans text-base text-ink/70">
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
          </>
        ) : (
          <>
            <Text className="mt-8 font-display text-3xl text-ink">
              Ingrese el código
            </Text>
            <Text className="mt-2 font-sans text-base text-ink/70">
              Enviamos un código de 6 dígitos a {email}. Ingréselo y defina su
              nueva contraseña.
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
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
