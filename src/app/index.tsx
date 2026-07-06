import { Redirect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/context/auth";
import { UserRole } from "@/graphql/enums";
import Loader from "@/components/ui/loader";

/** Gate de la app: decide a dónde entrar según sesión y rol. */
export default function Index() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }}>
        <Loader label="Cargando…" className="flex-1" />
      </SafeAreaView>
    );
  }

  if (!user) return <Redirect href="/login" />;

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
