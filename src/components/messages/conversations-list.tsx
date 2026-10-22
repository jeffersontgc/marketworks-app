import React from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { gql, useQuery } from "@apollo/client";
import { MessageCircle, Check, CheckCheck, Lock } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { Image } from "@/tw/image";
import { useAuth } from "@/context/auth";
import { getInitials } from "@/utils/utils";
import { friendlyError } from "@/lib/errors";
import Loader from "@/components/ui/loader";
import ErrorState from "@/components/ui/error-state";
import { getConversationTimeLabel } from "@/components/messages/chat/chat.helpers";
import { useConversationsLiveRefresh } from "@/components/messages/use-conversations-live-refresh";

interface Participant {
  uuid: string;
  firstname: string;
  lastname: string;
  pictureProfile?: string | null;
}
interface ConversationListItem {
  uuid: string;
  type?: string | null;
  isClosed?: boolean | null;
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
        isClosed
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

const MAX_BADGE_COUNT = 99;

interface RowProps {
  item: ConversationListItem;
  myUuid?: string;
  onOpen: (uuid: string) => void;
}

/** Fila de una conversación: contraparte, último mensaje, hora y no leídos. */
const ConversationRow: React.FC<RowProps> = ({ item, myUuid, onOpen }) => {
  const counterpart = item.client.uuid === myUuid ? item.professional : item.client;
  const unread = item.unreadCount ?? 0;
  const fullName = `${counterpart.firstname} ${counterpart.lastname}`;
  const preview = item.lastMessagePreview
    ? `${item.lastMessageMine ? "Usted: " : ""}${item.lastMessagePreview}`
    : (item.booking?.title ?? "Sin mensajes");

  return (
    <Pressable
      onPress={() => onOpen(item.uuid)}
      accessibilityRole="button"
      accessibilityLabel={`Chat con ${fullName}${unread > 0 ? `, ${unread} sin leer` : ""}`}
      className="flex-row items-center gap-3 rounded-3xl border border-ink/10 bg-white p-3 active:opacity-90"
    >
      <View className="h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-ink">
        {counterpart.pictureProfile ? (
          <Image source={counterpart.pictureProfile} style={{ width: 48, height: 48 }} />
        ) : (
          <Text className="font-display text-base text-white">
            {getInitials(counterpart.firstname, counterpart.lastname)}
          </Text>
        )}
      </View>
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="shrink font-sans-bold text-ink" numberOfLines={1}>
            {fullName}
          </Text>
          {item.type === "SUPPORT" ? (
            <View className="rounded-full bg-ink px-2 py-0.5">
              <Text className="font-sans-bold text-[10px] text-coral">Soporte</Text>
            </View>
          ) : null}
          {item.isClosed ? (
            <View className="flex-row items-center gap-0.5 rounded-full bg-mist px-2 py-0.5">
              <Lock color="#1e1b2e80" size={10} />
              <Text className="font-sans-medium text-[10px] text-ink/60">Cerrado</Text>
            </View>
          ) : null}
          <View className="flex-1" />
          {item.lastMessageAt ? (
            <Text
              className={`font-sans text-[11px] capitalize ${
                unread > 0 ? "font-sans-bold text-ink" : "text-ink/45"
              }`}
            >
              {getConversationTimeLabel(item.lastMessageAt)}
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
            className={`flex-1 text-xs ${
              unread > 0 ? "font-sans-medium text-ink/80" : "font-sans text-ink/55"
            }`}
            numberOfLines={1}
          >
            {preview}
          </Text>
          {unread > 0 ? (
            <View className="h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1.5">
              <Text className="font-sans-bold text-[11px] text-white">
                {unread > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : unread}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
};

const MemoConversationRow = React.memo(ConversationRow);
const extractConversationKey = (conversation: ConversationListItem) => conversation.uuid;

interface Props {
  /** Base de las rutas de conversación, ej. "/client/messages". */
  basePath: string;
}

/** Lista de conversaciones (rol-agnóstico). */
const ConversationsList: React.FC<Props> = ({ basePath }) => {
  const router = useRouter();
  const { user } = useAuth();

  const { data, loading, error, refetch } = useQuery<{
    conversations: { data: ConversationListItem[] };
  }>(CONVERSATIONS, {
    variables: { userUuid: user?.uuid ?? "" },
    skip: !user?.uuid,
    fetchPolicy: "cache-and-network",
  });
  const conversations = data?.conversations?.data ?? [];

  const refreshConversations = React.useCallback(() => void refetch(), [refetch]);
  useConversationsLiveRefresh(user?.uuid, refreshConversations);

  // Al volver de un chat (leyó mensajes) se actualizan no-leídos y checks.
  // El primer foco coincide con la carga inicial: no se repite.
  const hasFocusedRef = React.useRef<boolean>(false);
  useFocusEffect(
    React.useCallback(() => {
      if (hasFocusedRef.current && user?.uuid) refreshConversations();
      hasFocusedRef.current = true;
    }, [user?.uuid, refreshConversations]),
  );

  const openConversation = React.useCallback(
    (uuid: string) => router.push(`${basePath}/${uuid}` as never),
    [router, basePath],
  );

  const listEmpty = () => {
    if (loading) return <Loader label="Cargando…" />;
    if (error) {
      return (
        <ErrorState
          className="mt-6"
          message={friendlyError(error, "No se pudieron cargar sus mensajes.")}
          onRetry={() => void refetch()}
        />
      );
    }
    return (
      <View className="mt-10 items-center">
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-mist">
          <MessageCircle color="#1e1b2e66" size={24} />
        </View>
        <Text className="mt-3 font-sans-bold text-ink">Sin conversaciones</Text>
        <Text className="mt-1 text-center font-sans text-xs text-ink/55">
          Cuando contacte a un profesional, el chat aparecerá aquí.
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
      <FlatList
        data={conversations}
        keyExtractor={extractConversationKey}
        ListHeaderComponent={
          <Text className="mb-2 font-display text-3xl text-ink">Mensajes</Text>
        }
        contentContainerStyle={{ padding: 20, gap: 8 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={listEmpty()}
        renderItem={({ item }) => (
          <MemoConversationRow item={item} myUuid={user?.uuid} onOpen={openConversation} />
        )}
      />
    </SafeAreaView>
  );
};

export default ConversationsList;
