import { Redirect } from "expo-router";
import { useAuth } from "@/context/auth";
import { UserRole } from "@/graphql/enums";
import BrandSplash from "@/components/brand-splash";

/**
 * Gate de la app. Mientras la sesión resuelve (carga real), muestra el
 * `BrandSplash` (fondo oscuro + logo + texto); luego redirige.
 */
export default function Index() {
  const { user, loading } = useAuth();

  if (loading) return <BrandSplash />;

  if (!user) return <Redirect href="/welcome" />;

  return (
    <Redirect
      href={
        user.role?.value === UserRole.Professional
          ? "/professional/dashboard"
          : "/client/dashboard"
      }
    />
  );
}
