import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { gql, useQuery } from "@apollo/client";
import { MessageCircle, Check, CheckCheck } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { useAuth } from "@/context/auth";
import Loader from "@/components/ui/loader";

interface Participant {
  uuid: string;
  firstname: string;
  lastname: string;
  pictureProfile?: string | null;
}
interface ConversationListItem {
  uuid: string;
  type?: string | null;
  booking?: { title: string } | null;
  lastMessagePreview?: string | null;
  lastMessageAt?: string | null;
  lastMessageMine?: boolean | null;
  lastMessageRead?: boolean | null;
  unreadCount?: number | null;
  client: Participant;
  professional: Participant;
}

const CONVERSATIONS = gql`
  query MyConversations($userUuid: String!) {
    conversations(userUuid: $userUuid, take: 50) {
      data {
        uuid
        type
        lastMessagePreview
        lastMessageAt
        lastMessageMine
        lastMessageRead
        unreadCount
        booking { title }
        client { uuid firstname lastname pictureProfile }
        professional { uuid firstname lastname pictureProfile }
      }
    }
  }
`;

const timeShort = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleTimeString("es-NI", { hour: "2-digit", minute: "2-digit" })
    : "";
const initials = (f: string, l: string) =>
  `${f?.[0] ?? ""}${l?.[0] ?? ""}`.toUpperCase();

interface Props {
  /** Base de las rutas de conversación, ej. "/client/messages". */
  basePath: string;
}

/** Lista de conversaciones (port del `UserMessagesList` web). Rol-agnóstico. */
const ConversationsList: React.FC<Props> = ({ basePath }) => {
  const router = useRouter();
  const { user } = useAuth();

  const { data, loading } = useQuery(CONVERSATIONS, {
    variables: { userUuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
    pollInterval: 15000,
  });
  const conversations: ConversationListItem[] = data?.conversations?.data ?? [];

  if (loading && conversations.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <View className="p-5">
          <Text className="font-display text-3xl text-ink">Mensajes</Text>
        </View>
        <Loader label="Cargando…" className="flex-1" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <FlatList
        data={conversations}
        keyExtractor={(c) => c.uuid}
        ListHeaderComponent={
          <Text className="mb-2 font-display text-3xl text-ink">Mensajes</Text>
        }
        contentContainerStyle={{ padding: 20, gap: 8 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="mt-10 items-center">
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-mist">
              <MessageCircle color="#1e1b2e66" size={24} />
            </View>
            <Text className="mt-3 font-sans font-bold text-ink">Sin conversaciones</Text>
            <Text className="mt-1 text-center font-sans text-xs text-ink/55">
              Los chats aparecerán aquí.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const o = item.client.uuid === user?.uuid ? item.professional : item.client;
          const unread = item.unreadCount ?? 0;
          return (
            <Pressable
              onPress={() => router.push(`${basePath}/${item.uuid}`)}
              className="flex-row items-center gap-3 rounded-3xl border border-ink/10 bg-white p-3 active:opacity-90"
            >
              <View className="h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-ink">
                {o.pictureProfile ? (
                  <Image source={o.pictureProfile} style={{ width: 48, height: 48 }} />
                ) : (
                  <Text className="font-display text-base text-white">
                    {initials(o.firstname, o.lastname)}
                  </Text>
                )}
              </View>
              <View className="min-w-0 flex-1">
                <View className="flex-row items-center gap-2">
                  <Text className="shrink font-sans font-bold text-ink" numberOfLines={1}>
                    {o.firstname} {o.lastname}
                  </Text>
                  {item.type === "SUPPORT" ? (
                    <View className="rounded-full bg-ink px-2 py-0.5">
                      <Text className="font-sans-bold text-[10px] text-coral">
                        Soporte
                      </Text>
                    </View>
                  ) : null}
                  <View className="flex-1" />
                  {item.lastMessageAt ? (
                    <Text
                      className={`font-sans text-[11px] ${
                        unread > 0 ? "font-bold text-ink" : "text-ink/45"
                      }`}
                    >
                      {timeShort(item.lastMessageAt)}
                    </Text>
                  ) : null}
                </View>
                <View className="mt-0.5 flex-row items-center gap-1.5">
                  {item.lastMessageMine ? (
                    item.lastMessageRead ? (
                      <CheckCheck color="#ff6a4c" size={14} />
                    ) : (
                      <Check color="#1e1b2e66" size={14} />
                    )
                  ) : null}
                  <Text
                    className={`flex-1 font-sans text-xs ${
                      unread > 0 ? "font-semibold text-ink/80" : "text-ink/55"
                    }`}
                    numberOfLines={1}
                  >
                    {item.lastMessagePreview
                      ? `${item.lastMessageMine ? "Tú: " : ""}${item.lastMessagePreview}`
                      : (item.booking?.title ?? "Sin mensajes")}
                  </Text>
                  {unread > 0 ? (
                    <View className="h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1.5">
                      <Text className="font-sans text-[11px] font-bold text-white">
                        {unread > 99 ? "99+" : unread}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
};

export default ConversationsList;
