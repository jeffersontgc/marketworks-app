import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  MessageSquare,
  Star,
  Tag,
  Sparkles,
  UserPlus,
  type LucideIcon,
} from "lucide-react-native";
import { useQuery, useMutation } from "@apollo/client";
import { ScrollView, View, Text, Pressable } from "@/tw";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { UserRole } from "@/graphql/enums";
import {
  MY_NOTIFICATION_SETTINGS,
  UPDATE_NOTIFICATION_SETTINGS,
} from "@/utils/querys";
import Switch from "@/components/ui/switch";
import Loader from "@/components/ui/loader";

type SettingKey =
  | "allowMessages"
  | "allowReviews"
  | "allowServices"
  | "allowPromos"
  | "allowFollows";

interface SettingRow {
  key: SettingKey;
  icon: LucideIcon;
  label: string;
  desc: string;
}

const CLIENT_ROWS: SettingRow[] = [
  {
    key: "allowMessages",
    icon: MessageSquare,
    label: "Mensajes",
    desc: "Cuando un profesional le escribe.",
  },
  {
    key: "allowPromos",
    icon: Tag,
    label: "Promociones",
    desc: "Descuentos de los profesionales que sigue.",
  },
  {
    key: "allowServices",
    icon: Sparkles,
    label: "Servicios nuevos",
    desc: "Cuando un profesional que sigue publica un servicio.",
  },
];

const PRO_ROWS: SettingRow[] = [
  {
    key: "allowMessages",
    icon: MessageSquare,
    label: "Mensajes",
    desc: "Cuando un cliente le escribe.",
  },
  {
    key: "allowReviews",
    icon: Star,
    label: "Reseñas",
    desc: "Cuando recibe una reseña nueva.",
  },
  {
    key: "allowFollows",
    icon: UserPlus,
    label: "Nuevos seguidores",
    desc: "Cuando un cliente comienza a seguirlo.",
  },
];

/** Preferencias de notificación (compartida cliente/profesional). */
const NotificationSettings: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();
  const isPro = user?.role?.value === UserRole.Professional;
  const rows = isPro ? PRO_ROWS : CLIENT_ROWS;

  const { data, loading } = useQuery(MY_NOTIFICATION_SETTINGS, {
    fetchPolicy: "cache-and-network",
  });
  const [update] = useMutation(UPDATE_NOTIFICATION_SETTINGS);

  // Overrides optimistas por clave; el valor del servidor es la base.
  const [overrides, setOverrides] = React.useState<
    Partial<Record<SettingKey, boolean>>
  >({});
  const settings = data?.myNotificationSettings;

  const valueOf = (key: SettingKey): boolean =>
    overrides[key] ?? settings?.[key] ?? true;

  const toggle = async (key: SettingKey) => {
    const next = !valueOf(key);
    setOverrides((o) => ({ ...o, [key]: next }));
    try {
      await update({ variables: { input: { [key]: next } } });
    } catch {
      setOverrides((o) => ({ ...o, [key]: !next }));
      toast.error("No se pudo guardar la preferencia.");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <ScrollView className="flex-1" contentContainerClassName="p-5 gap-4">
        <Pressable
          onPress={() => router.back()}
          className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
        >
          <ArrowLeft color="#1e1b2e" size={18} />
          <Text className="font-sans text-sm font-bold text-ink">Volver</Text>
        </Pressable>

        <View>
          <Text className="font-display text-3xl text-ink">Notificaciones</Text>
          <Text className="mt-1 font-sans text-base text-ink/70">
            Elija qué avisos quiere recibir.
          </Text>
        </View>

        {loading && !settings ? (
          <Loader label="Cargando preferencias…" className="min-h-[200px]" />
        ) : (
          <View className="overflow-hidden rounded-3xl bg-white">
            {rows.map((r, i) => {
              const Icon = r.icon;
              return (
                <View
                  key={r.key}
                  className={`flex-row items-center gap-3 px-4 py-3.5 ${
                    i === rows.length - 1 ? "" : "border-b border-ink/5"
                  }`}
                >
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-coral/15">
                    <Icon color="#ff6a4c" size={20} />
                  </View>
                  <View className="min-w-0 flex-1">
                    <Text className="font-sans-medium text-base text-ink">
                      {r.label}
                    </Text>
                    <Text className="font-sans text-xs text-ink/55">
                      {r.desc}
                    </Text>
                  </View>
                  <Switch
                    checked={valueOf(r.key)}
                    onChange={() => toggle(r.key)}
                  />
                </View>
              );
            })}
          </View>
        )}

        <Text className="px-1 font-sans text-xs text-ink/45">
          Aplica a las notificaciones dentro del app y a las push del
          dispositivo.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

export default NotificationSettings;
