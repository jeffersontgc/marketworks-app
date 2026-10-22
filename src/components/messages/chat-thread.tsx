import React from "react";
import { FlatList, Keyboard, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { gql, useQuery, useMutation, useApolloClient } from "@apollo/client";
import { io, type Socket } from "socket.io-client";
import * as DocumentPicker from "expo-document-picker";
import { ArrowLeft, Send, Check, CheckCheck, Paperclip, DollarSign } from "lucide-react-native";
import { View, Text, Pressable, TextInput } from "@/tw";
import { Image } from "@/tw/image";
import { useAuth } from "@/context/auth";
import { useToast } from "@/context/toast";
import { getToken } from "@/lib/auth-token";
import { uploadFile } from "@/lib/upload";
import { friendlyError } from "@/lib/errors";
import { API_URL } from "@/lib/config";
import { MessageType, OfferStatus } from "@/graphql/enums";
import Loader from "@/components/ui/loader";
import Check2 from "@/components/ui/check";
import { mergeChatMessages, type ChatMessage } from "./chat-thread.helpers";

const EMPTY_MESSAGES: ChatMessage[] = [];

const CONVERSATION_DETAIL = gql`
  query ConversationDetail($uuid: String!) {
    conversation(uuid: $uuid) {
      uuid
      isClosed
      booking { title }
      client { uuid firstname lastname pictureProfile }
      professional { uuid firstname lastname pictureProfile }
      messages {
        uuid type messageText offerAmount offerStatus isRead createdAt
        sender { uuid firstname }
        files { uuid fileUrl fileType }
      }
    }
  }
`;
const MARK_READ = gql`
  mutation MarkConversationAsRead($conversationUuid: String!, $userUuid: String!) {
    markConversationAsRead(conversationUuid: $conversationUuid, userUuid: $userUuid) {
      status
    }
  }
`;
const RESPOND_OFFER = gql`
  mutation RespondToOffer($messageUuid: String!, $userUuid: String!, $accept: Boolean!) {
    respondToOffer(messageUuid: $messageUuid, userUuid: $userUuid, accept: $accept) {
      status
    }
  }
`;

const C = (n: number) => `C$${n.toLocaleString("es-NI")}`;
const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString("es-NI", { hour: "2-digit", minute: "2-digit" });
const isImage = (t: string) => t.startsWith("image/");

/** Hilo de chat con socket.io en tiempo real. Rol-agnóstico (cliente/profesional). */
const ChatThread: React.FC = () => {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  const router = useRouter();
  const { user, updateSession } = useAuth();
  const toast = useToast();
  const myUuid = user?.uuid;

  // Lo llegado por socket; la lista visible se deriva junto con lo del servidor.
  const [liveMessages, setLiveMessages] = React.useState<ChatMessage[]>([]);
  const [isReadByOther, setIsReadByOther] = React.useState<boolean>(false);
  const [text, setText] = React.useState<string>("");
  const [offerMode, setOfferMode] = React.useState<boolean>(false);
  const [offerValue, setOfferValue] = React.useState<string>("");
  const [uploading, setUploading] = React.useState<boolean>(false);
  const socketRef = React.useRef<Socket | null>(null);
  const listRef = React.useRef<FlatList<ChatMessage>>(null);
  const [kbHeight, setKbHeight] = React.useState<number>(0);

  // Manejo manual del teclado: subimos el input solo mientras el teclado está
  // visible y volvemos a 0 al ocultarlo (evita el hueco residual del
  // KeyboardAvoidingView en edge-to-edge).
  React.useEffect(() => {
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSub = Keyboard.addListener(showEvt, (e) => {
      setKbHeight(e.endCoordinates.height);
      listRef.current?.scrollToEnd({ animated: true });
    });
    const hideSub = Keyboard.addListener(hideEvt, () => setKbHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const { data, loading, refetch } = useQuery(CONVERSATION_DETAIL, {
    variables: { uuid: uuid ?? "" },
    skip: !uuid,
    fetchPolicy: "network-only",
  });
  const [markRead] = useMutation(MARK_READ);
  const [respondOffer, { loading: responding }] = useMutation(RESPOND_OFFER);
  const apollo = useApolloClient();

  const conversation = data?.conversation ?? null;
  const other =
    conversation?.client?.uuid === myUuid
      ? conversation?.professional
      : conversation?.client;

  const serverMessages: ChatMessage[] = conversation?.messages ?? EMPTY_MESSAGES;
  const messages = React.useMemo(
    () => mergeChatMessages({ serverMessages, liveMessages, isReadByOther, myUuid }),
    [serverMessages, liveMessages, isReadByOther, myUuid],
  );

  React.useEffect(() => {
    if (!uuid || !myUuid) return;
    let socket: Socket | null = null;
    let cancelled = false;

    (async () => {
      const token = await getToken();
      if (!token || cancelled) return;
      socket = io(`${API_URL}/conversations`, {
        auth: { token },
        transports: ["websocket"],
      });
      socketRef.current = socket;

      const join = () => socket?.emit("join_conversation", { conversationUuid: uuid });
      if (socket.connected) join();
      socket.on("connect", join);

      socket.on("new_message", (msg: ChatMessage) => {
        setLiveMessages((prev) =>
          prev.some((m) => m.uuid === msg.uuid) ? prev : [...prev, msg],
        );
        apollo.refetchQueries({ include: ["MyConversations"] });
        if (msg.sender?.uuid !== myUuid) {
          markRead({ variables: { conversationUuid: uuid, userUuid: myUuid } })
            .then(() => updateSession())
            .catch(() => {});
          socket?.emit("read_conversation", { conversationUuid: uuid });
        }
      });

      socket.on("messages_read", (payload: { readerUuid?: string }) => {
        if (payload?.readerUuid && payload.readerUuid !== myUuid) setIsReadByOther(true);
      });

      markRead({ variables: { conversationUuid: uuid, userUuid: myUuid } })
        .then(() => {
          updateSession();
          apollo.refetchQueries({ include: ["MyConversations"] });
        })
        .catch(() => {});
      socket.emit("read_conversation", { conversationUuid: uuid });
    })();

    return () => {
      cancelled = true;
      socket?.emit("leave_conversation", { conversationUuid: uuid });
      socket?.disconnect();
      socketRef.current = null;
    };
  }, [uuid, myUuid, markRead, updateSession, apollo]);

  const sendText = () => {
    const content = text.trim();
    const socket = socketRef.current;
    if (!content || !socket || !uuid) return;
    socket.emit("send_message", {
      conversationUuid: uuid,
      messageType: MessageType.Text,
      content,
    });
    setText("");
  };

  const sendOffer = () => {
    const amount = Number(offerValue);
    const socket = socketRef.current;
    if (!amount || amount <= 0 || !socket || !uuid) return;
    socket.emit("send_message", {
      conversationUuid: uuid,
      messageType: MessageType.Offer,
      offerAmount: amount,
    });
    setOfferValue("");
    setOfferMode(false);
  };

  const pickAndSend = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: ["image/*", "application/pdf"],
      copyToCacheDirectory: true,
    });
    if (res.canceled || !res.assets?.[0]) return;
    const a = res.assets[0];
    const socket = socketRef.current;
    if (!socket || !uuid) return;
    setUploading(true);
    try {
      const url = await uploadFile({
        uri: a.uri,
        name: a.name ?? "archivo",
        type: a.mimeType ?? "application/octet-stream",
      });
      socket.emit("send_message", {
        conversationUuid: uuid,
        messageType: MessageType.Text,
        files: [{ url, type: a.mimeType ?? "application/octet-stream" }],
      });
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo subir el archivo."));
    } finally {
      setUploading(false);
    }
  };

  const handleOffer = async (messageUuid: string, accept: boolean) => {
    if (!myUuid) return;
    try {
      await respondOffer({ variables: { messageUuid, userUuid: myUuid, accept } });
      await refetch();
      await updateSession();
      toast.success(accept ? "Oferta aceptada" : "Oferta rechazada");
    } catch (err) {
      toast.error(friendlyError(err, "No se pudo responder a la oferta."));
    }
  };

  const hasAcceptedOffer = messages.some(
    (m) => m.type === MessageType.Offer && m.offerStatus === OfferStatus.Accepted,
  );

  if (loading && messages.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <StatusBar style="dark" />
        <Loader label="Cargando chat…" className="flex-1" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <View className="flex-row items-center gap-2 border-b border-ink/10 bg-white px-3 py-2">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full active:opacity-70"
        >
          <ArrowLeft color="#1e1b2e" size={20} />
        </Pressable>
        <View className="h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-ink">
          {other?.pictureProfile ? (
            <Image source={other.pictureProfile} style={{ width: 36, height: 36 }} />
          ) : (
            <Text className="font-display text-sm text-white">
              {`${other?.firstname?.[0] ?? ""}${other?.lastname?.[0] ?? ""}`.toUpperCase()}
            </Text>
          )}
        </View>
        <View className="flex-1 flex-row items-center gap-1">
          <Text className="shrink font-sans font-bold text-ink" numberOfLines={1}>
            {other?.firstname} {other?.lastname}
          </Text>
          <Check2 verified={!!other?.isVerified} size="sm" />
        </View>
      </View>

      <View className="flex-1" style={{ paddingBottom: kbHeight }}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.uuid}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const mine = item.sender?.uuid === myUuid;
            if (item.type === MessageType.Offer) {
              const pending = item.offerStatus === OfferStatus.Pending;
              return (
                <View className={`max-w-[85%] ${mine ? "self-end" : "self-start"}`}>
                  <View className="rounded-2xl border border-coral/30 bg-white p-4">
                    <Text className="font-sans text-xs font-bold uppercase text-coral">
                      Oferta
                    </Text>
                    <Text className="mt-1 font-display text-2xl text-ink">
                      {C(item.offerAmount ?? 0)}
                    </Text>
                    {item.offerStatus && item.offerStatus !== OfferStatus.Pending ? (
                      <Text className="mt-1 font-sans text-xs text-ink/55">
                        {item.offerStatus === OfferStatus.Accepted
                          ? "Aceptada"
                          : item.offerStatus === OfferStatus.Rejected
                            ? "Rechazada"
                            : "Contraofertada"}
                      </Text>
                    ) : null}
                    {pending && !mine ? (
                      <View className="mt-3 flex-row gap-2">
                        <Pressable
                          disabled={responding}
                          onPress={() => handleOffer(item.uuid, true)}
                          className="flex-1 items-center rounded-xl bg-coral py-2 active:opacity-80"
                        >
                          <Text className="font-sans text-sm font-bold text-white">
                            Aceptar
                          </Text>
                        </Pressable>
                        <Pressable
                          disabled={responding}
                          onPress={() => handleOffer(item.uuid, false)}
                          className="flex-1 items-center rounded-xl border border-ink/15 py-2 active:opacity-80"
                        >
                          <Text className="font-sans text-sm font-medium text-ink/70">
                            Rechazar
                          </Text>
                        </Pressable>
                      </View>
                    ) : null}
                  </View>
                </View>
              );
            }
            return (
              <View className={`max-w-[80%] ${mine ? "self-end" : "self-start"}`}>
                <View
                  className={`rounded-2xl px-4 py-2.5 ${
                    mine ? "bg-coral" : "border border-ink/10 bg-white"
                  }`}
                >
                  {item.files?.map((f) =>
                    isImage(f.fileType) ? (
                      <Image
                        key={f.uuid}
                        source={f.fileUrl}
                        style={{ width: 180, height: 180, borderRadius: 12 }}
                      />
                    ) : (
                      <Text
                        key={f.uuid}
                        className={`font-sans text-sm ${mine ? "text-white" : "text-ink"}`}
                      >
                        📎 Archivo
                      </Text>
                    ),
                  )}
                  {item.messageText ? (
                    <Text className={`font-sans text-base ${mine ? "text-white" : "text-ink"}`}>
                      {item.messageText}
                    </Text>
                  ) : null}
                </View>
                <View
                  className={`mt-0.5 flex-row items-center gap-1 ${
                    mine ? "self-end" : "self-start"
                  }`}
                >
                  <Text className="font-sans text-[10px] text-ink/40">
                    {timeLabel(item.createdAt)}
                  </Text>
                  {mine ? (
                    item.isRead ? (
                      <CheckCheck color="#ff6a4c" size={12} />
                    ) : (
                      <Check color="#1e1b2e66" size={12} />
                    )
                  ) : null}
                </View>
              </View>
            );
          }}
        />

        {offerMode ? (
          <View className="flex-row items-center gap-2 border-t border-ink/10 bg-white px-3 py-2">
            <View className="flex-1 flex-row items-center gap-1 rounded-2xl border border-coral/40 bg-coral/5 px-4">
              <Text className="font-display text-base text-coral">C$</Text>
              <TextInput
                value={offerValue}
                onChangeText={setOfferValue}
                keyboardType="numeric"
                placeholder="Monto de la oferta"
                placeholderTextColor="#1e1b2e66"
                className="min-h-[44px] flex-1 font-sans text-base text-ink"
              />
            </View>
            <Pressable
              onPress={() => {
                setOfferMode(false);
                setOfferValue("");
              }}
              className="px-2 py-2"
            >
              <Text className="font-sans text-sm text-ink/60">Cancelar</Text>
            </Pressable>
            <Pressable
              onPress={sendOffer}
              disabled={!offerValue.trim()}
              className={`h-11 items-center justify-center rounded-full px-4 ${
                offerValue.trim() ? "bg-coral" : "bg-coral/40"
              }`}
            >
              <Text className="font-sans text-sm font-bold text-white">Enviar</Text>
            </Pressable>
          </View>
        ) : (
          <View className="flex-row items-end gap-2 border-t border-ink/10 bg-white px-3 py-2">
            <Pressable
              onPress={pickAndSend}
              disabled={uploading}
              className="h-11 w-11 items-center justify-center rounded-full bg-mist"
            >
              <Paperclip color="#1e1b2e" size={18} />
            </Pressable>
            {!hasAcceptedOffer ? (
              <Pressable
                onPress={() => setOfferMode(true)}
                className="h-11 w-11 items-center justify-center rounded-full bg-mist"
              >
                <DollarSign color="#ff6a4c" size={18} />
              </Pressable>
            ) : null}
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={uploading ? "Subiendo archivo…" : "Escriba un mensaje…"}
              placeholderTextColor="#1e1b2e66"
              multiline
              editable={!uploading}
              className="max-h-[120px] min-h-[44px] flex-1 rounded-2xl border border-ink/15 bg-cloud px-4 py-2.5 font-sans text-base text-ink"
            />
            <Pressable
              onPress={sendText}
              disabled={!text.trim()}
              className={`h-11 w-11 items-center justify-center rounded-full ${
                text.trim() ? "bg-ink" : "bg-ink/30"
              }`}
            >
              <Send color="#ffffff" size={18} />
            </Pressable>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default ChatThread;
