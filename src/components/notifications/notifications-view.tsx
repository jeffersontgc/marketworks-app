import React from "react";
import { SectionList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { gql, useQuery, useMutation } from "@apollo/client";
import {
  ArrowLeft,
  Bell,
  MessageSquare,
  Star,
  Sparkles,
  CalendarCheck,
  CheckCheck,
  UserPlus,
  Tag,
  type LucideIcon,
} from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { NotificationType } from "@/graphql/enums";
import Combobox from "@/components/ui/combobox";
import Loader from "@/components/ui/loader";

interface Notification {
  uuid: string;
  type: NotificationType;
  title: string;
  description: string;
  isRead: boolean;
  createdAt: string;
  redirectUuid?: string | null;
}

const NOTIFICATIONS = gql`
  query Notifications($userUuid: String!) {
    notifications(userUuid: $userUuid, take: 100) {
      data {
        uuid
        type
        title
        description
        isRead
        createdAt
        redirectUuid
      }
    }
  }
`;
const MARK_ALL = gql`
  mutation MarkAllNotificationsAsRead($userUuid: String!) {
    markAllNotificationsAsRead(userUuid: $userUuid) {
      status
    }
  }
`;
const MARK_ONE = gql`
  mutation MarkNotificationAsRead($uuid: String!) {
    markNotificationAsRead(uuid: $uuid) {
      status
    }
  }
`;

const ICON: Record<NotificationType, LucideIcon> = {
  [NotificationType.Message]: MessageSquare,
  [NotificationType.Review]: Star,
  [NotificationType.ServiceNew]: Sparkles,
  [NotificationType.Booking]: CalendarCheck,
  [NotificationType.Follow]: UserPlus,
  [NotificationType.Promo]: Tag,
  [NotificationType.System]: Bell,
};

const dayKey = (iso: string) => new Date(iso).toISOString().slice(0, 10);
const dayLabel = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  const yest = new Date();
  yest.setDate(today.getDate() - 1);
  if (dayKey(iso) === dayKey(today.toISOString())) return "Hoy";
  if (dayKey(iso) === dayKey(yest.toISOString())) return "Ayer";
  return d.toLocaleDateString("es-NI", { weekday: "long", day: "numeric", month: "long" });
};
const relTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("es-NI", { hour: "2-digit", minute: "2-digit" });

interface Props {
  basePath: string;
}

const NotificationsView: React.FC<Props> = ({ basePath }) => {
  const router = useRouter();
  const { user, updateSession } = useAuth();
  const toast = useToast();
  const [selectedDay, setSelectedDay] = React.useState("ALL");

  const { data, loading, refetch } = useQuery(NOTIFICATIONS, {
    variables: { userUuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const [markAll] = useMutation(MARK_ALL);
  const [markOne] = useMutation(MARK_ONE);

  const notifications: Notification[] = data?.notifications?.data ?? [];
  const hasUnread = notifications.some((n) => !n.isRead);

  const hrefFor = (n: Notification): string | null => {
    if (!n.redirectUuid) return null;
    switch (n.type) {
      case NotificationType.Booking:
        return `${basePath}/bookings/${n.redirectUuid}`;
      case NotificationType.Message:
        return `${basePath}/messages/${n.redirectUuid}`;
      // Reseña nueva → el profesional la ve en el detalle de esa reserva.
      case NotificationType.Review:
        return `${basePath}/bookings/${n.redirectUuid}`;
      // Promo / servicio nuevo de un profesional seguido → detalle del servicio
      // (solo tiene sentido en la vista del cliente).
      case NotificationType.Promo:
      case NotificationType.ServiceNew:
        return basePath.startsWith("/client")
          ? `${basePath}/explore/${n.redirectUuid}`
          : null;
      default:
        return null;
    }
  };

  const dayOptions = React.useMemo(() => {
    const seen = new Set<string>();
    const opts = [{ value: "ALL", label: "Todos los días" }];
    for (const n of notifications) {
      const k = dayKey(n.createdAt);
      if (!seen.has(k)) {
        seen.add(k);
        opts.push({ value: k, label: dayLabel(n.createdAt) });
      }
    }
    return opts;
  }, [notifications]);

  const visible =
    selectedDay === "ALL"
      ? notifications
      : notifications.filter((n) => dayKey(n.createdAt) === selectedDay);

  const sections = React.useMemo(() => {
    const map = new Map<string, { title: string; data: Notification[] }>();
    for (const n of visible) {
      const k = dayKey(n.createdAt);
      if (!map.has(k)) map.set(k, { title: dayLabel(n.createdAt), data: [] });
      map.get(k)!.data.push(n);
    }
    return Array.from(map.values());
  }, [visible]);

  const open = async (n: Notification) => {
    const href = hrefFor(n);
    if (!n.isRead) {
      await markOne({ variables: { uuid: n.uuid } }).catch(() => {});
      updateSession();
      refetch();
    }
    if (href) router.push(href as never);
  };

  const onMarkAll = async () => {
    if (!user?.uuid) return;
    try {
      await markAll({ variables: { userUuid: user.uuid } });
      updateSession();
      refetch();
      toast.success("Notificaciones marcadas como leídas");
    } catch (err: any) {
      toast.error(err.message || "No se pudieron marcar las notificaciones.");
    }
  };

  const Header = (
    <View className="gap-4 pb-2">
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
          Mensajes, reseñas y novedades de su cuenta.
        </Text>
      </View>
      {hasUnread ? (
        <Pressable
          onPress={onMarkAll}
          className="flex-row items-center gap-1.5 self-start active:opacity-70"
        >
          <CheckCheck color="#ff6a4c" size={16} />
          <Text className="font-sans text-sm font-bold text-coral">
            Marcar todas como leídas
          </Text>
        </Pressable>
      ) : null}
      {notifications.length > 0 ? (
        <Combobox
          label="Filtrar por día"
          options={dayOptions}
          value={selectedDay}
          onChange={(v) => setSelectedDay(v as string)}
        />
      ) : null}
    </View>
  );

  if (loading && notifications.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <View className="p-5">{Header}</View>
        <Loader label="Cargando…" className="flex-1" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <SectionList
        sections={sections}
        keyExtractor={(n) => n.uuid}
        ListHeaderComponent={Header}
        contentContainerStyle={{ padding: 20, gap: 8 }}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        renderSectionHeader={({ section }) => (
          <Text className="mb-1 mt-3 font-sans text-sm font-medium uppercase tracking-wide text-ink/50">
            {section.title}
          </Text>
        )}
        ListEmptyComponent={
          <View className="mt-10 items-center">
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-mist">
              <Bell color="#1e1b2e66" size={24} />
            </View>
            <Text className="mt-3 font-sans font-bold text-ink">
              {notifications.length === 0
                ? "No tiene notificaciones"
                : "Sin notificaciones ese día"}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const Icon = ICON[item.type] ?? Bell;
          return (
            <Pressable
              onPress={() => open(item)}
              className={`mb-2 flex-row items-start gap-3 rounded-3xl border p-4 active:opacity-90 ${
                item.isRead ? "border-ink/10 bg-white" : "border-coral/30 bg-coral/5"
              }`}
            >
              <View
                className={`h-9 w-9 items-center justify-center rounded-xl ${
                  item.isRead ? "bg-mist" : "bg-coral"
                }`}
              >
                <Icon color={item.isRead ? "#1e1b2e80" : "#ffffff"} size={18} />
              </View>
              <View className="flex-1">
                <Text className="font-sans font-bold text-ink" numberOfLines={1}>
                  {item.title}
                </Text>
                <Text className="mt-0.5 font-sans text-sm text-ink/60" numberOfLines={2}>
                  {item.description}
                </Text>
                <Text className="mt-1 font-sans text-[11px] text-ink/40">
                  {relTime(item.createdAt)}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
};

export default NotificationsView;
