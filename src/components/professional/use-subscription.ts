import { Alert } from "react-native";
import { useMutation } from "@apollo/client";
import * as WebBrowser from "expo-web-browser";
import { useAuth } from "@/context/auth";
import { useProfessional } from "@/context/professional";
import {
  CREATE_CHECKOUT_SESSION,
  CREATE_CUSTOMER_PORTAL,
} from "@/utils/querys";

const PRICE_ID = process.env.EXPO_PUBLIC_STRIPE_PRICE_ID ?? "";

/** Lógica de la pantalla de suscripción (checkout + portal de Stripe). */
export const useSubscription = () => {
  const { user, updateSession } = useAuth();
  const { hasActiveSubscription } = useProfessional();
  const subscription = user?.subscription ?? null;

  const [checkout, { loading: checkoutLoading }] = useMutation(
    CREATE_CHECKOUT_SESSION,
  );
  const [openPortal, { loading: portalLoading }] = useMutation(
    CREATE_CUSTOMER_PORTAL,
  );

  const openUrl = async (url?: string) => {
    if (!url) return;
    await WebBrowser.openBrowserAsync(url);
    // Al cerrar el navegador, refrescamos la sesión por si cambió el plan.
    await updateSession();
  };

  const handleSubscribe = async () => {
    if (!PRICE_ID) {
      Alert.alert(
        "Configuración pendiente",
        "Falta configurar el plan de Stripe (EXPO_PUBLIC_STRIPE_PRICE_ID).",
      );
      return;
    }
    try {
      const { data } = await checkout({
        variables: { input: { priceId: PRICE_ID } },
      });
      const url = data?.createCheckoutSession?.url;
      if (url) await openUrl(url);
      else Alert.alert("Error", "No se pudo iniciar el pago. Intentá de nuevo.");
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo iniciar el pago.");
    }
  };

  const handleManage = async () => {
    try {
      const { data } = await openPortal();
      const url = data?.createCustomerPortal?.url;
      if (url) await openUrl(url);
      else Alert.alert("Error", "No se pudo abrir el portal de gestión.");
    } catch (err: any) {
      Alert.alert("Error", err.message || "No se pudo abrir el portal.");
    }
  };

  return {
    subscription,
    hasActiveSubscription,
    priceId: PRICE_ID,
    checkoutLoading,
    portalLoading,
    handleSubscribe,
    handleManage,
  };
};
