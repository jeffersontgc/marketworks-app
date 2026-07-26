import { Redirect, Tabs, useSegments } from "expo-router";
import { Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { House, Briefcase, CalendarCheck, TrendingUp } from "lucide-react-native";
import { useAuth } from "@/context/auth";
import ProfessionalProvider from "@/context/professional";
import { UserRole } from "@/graphql/enums";
import Loader from "@/components/ui/loader";
import { usePushToken } from "@/hook/usePushToken";
import { usePushRedirect } from "@/hook/usePushRedirect";

const CORAL = "#ff6a4c";
const INACTIVE = "#1e1b2e66";

/** Guard + navegación principal (Tabs) del profesional. */
export default function ProfessionalLayout() {
  const { user, loading } = useAuth();
  // Registra el token de push y navega al destino al tocar una notificación.
  usePushToken();
  usePushRedirect();
  const segments = useSegments();
  // ¿Estamos dentro del hilo de chat (messages/[uuid])? Ocultamos la tab bar
  // para que no tape el input de escritura.
  const inChatThread =
    segments[segments.length - 2] === "messages" &&
    segments[segments.length - 1] === "[uuid]";

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }}>
        <Loader className="flex-1" />
      </SafeAreaView>
    );
  }
  if (!user) return <Redirect href="/login" />;
  if (user.role?.value !== UserRole.Professional) {
    return <Redirect href="/client/dashboard" />;
  }

  return (
    <ProfessionalProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: CORAL,
          tabBarInactiveTintColor: INACTIVE,
          tabBarLabelStyle: { fontSize: 11 },
          // Quita el ripple/sombra de Android al tocar una tab.
          tabBarButton: (props) => (
            <Pressable {...(props as any)} android_ripple={null} />
          ),
        }}
      >
        <Tabs.Screen
          name="dashboard"
          options={{
            title: "Inicio",
            tabBarIcon: ({ color, size }) => (
              <House color={color} size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="services"
          options={{
            title: "Servicios",
            tabBarIcon: ({ color, size }) => (
              <Briefcase color={color} size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="bookings"
          options={{
            title: "Reservas",
            tabBarIcon: ({ color, size }) => (
              <CalendarCheck color={color} size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="analytics"
          options={{
            title: "Estadísticas",
            tabBarIcon: ({ color, size }) => (
              <TrendingUp color={color} size={size} />
            ),
          }}
        />
        {/* Mensajes y Perfil salen de la barra: se acceden desde el header.
            En el hilo de chat ocultamos igual la barra para no tapar el input. */}
        <Tabs.Screen
          name="messages"
          options={{
            href: null,
            tabBarStyle: inChatThread ? { display: "none" } : undefined,
          }}
        />
        <Tabs.Screen name="profile" options={{ href: null }} />
        <Tabs.Screen name="viewers" options={{ href: null }} />
        <Tabs.Screen name="followers" options={{ href: null }} />
        <Tabs.Screen name="notifications" options={{ href: null }} />
        <Tabs.Screen name="subscription" options={{ href: null }} />
      </Tabs>
    </ProfessionalProvider>
  );
}
