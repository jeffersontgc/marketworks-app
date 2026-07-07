import { useMutation } from "@apollo/client";
import * as WebBrowser from "expo-web-browser";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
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
  const toast = useToast();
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
      toast.warning("Falta configurar el plan de Stripe.");
      return;
    }
    try {
      const { data } = await checkout({
        variables: { input: { priceId: PRICE_ID } },
      });
      const url = data?.createCheckoutSession?.url;
      if (url) await openUrl(url);
      else toast.error("No se pudo iniciar el pago. Intente de nuevo.");
    } catch (err: any) {
      toast.error(err.message || "No se pudo iniciar el pago.");
    }
  };

  const handleManage = async () => {
    try {
      const { data } = await openPortal();
      const url = data?.createCustomerPortal?.url;
      if (url) await openUrl(url);
      else toast.error("No se pudo abrir el portal de gestión.");
    } catch (err: any) {
      toast.error(err.message || "No se pudo abrir el portal.");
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
