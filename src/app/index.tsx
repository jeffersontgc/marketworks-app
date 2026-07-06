import { ActivityIndicator } from "react-native";
import { Redirect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { View } from "@/tw";
import { useAuth } from "@/context/auth";
import { UserRole } from "@/graphql/enums";
import AuthBrand from "@/components/auth/auth-brand";

/** Gate de la app: decide a dónde entrar según sesión y rol. */
export default function Index() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <SafeAreaView
        className="flex-1"
        style={{ flex: 1, backgroundColor: "#1e1b2e" }}
      >
        <StatusBar style="light" />
        <View className="flex-1 items-center justify-center gap-8">
          <AuthBrand tone="dark" layout="stack" size="lg" />
          <ActivityIndicator color="#ff6a4c" />
        </View>
      </SafeAreaView>
    );
  }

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
