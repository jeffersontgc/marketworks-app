import React from "react";
import { FlatList, Keyboard, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { View } from "@/tw";
import { MessageType, OfferStatus } from "@/graphql/enums";
import { friendlyError } from "@/lib/errors";
import { useGoBack } from "@/hook/useGoBack";
import Loader from "@/components/ui/loader";
import Button from "@/components/ui/button";
import ErrorState from "@/components/ui/error-state";
import { useChatThread } from "@/components/messages/chat/use-chat-thread";
import ChatHeader from "@/components/messages/chat/chat-header";
import ChatDaySeparator from "@/components/messages/chat/chat-day-separator";
import MessageBubble from "@/components/messages/chat/message-bubble";
import OfferCard from "@/components/messages/chat/offer-card";
import AgreementCard from "@/components/messages/chat/agreement-card";
import TypingIndicator from "@/components/messages/chat/typing-indicator";
import ChatComposer, { type OfferDraftRequest } from "@/components/messages/chat/chat-composer";
import ChatClosedBanner from "@/components/messages/chat/chat-closed-banner";
import AttachmentViewer from "@/components/messages/chat/attachment-viewer";
import type { ChatListItem } from "@/components/messages/chat/chat.types";

const extractItemKey = (item: ChatListItem) => item.key;

/**
 * Hilo de chat en tiempo real (rol-agnóstico: lo usan cliente y profesional).
 * Toda la lógica vive en `useChatThread`; aquí solo se compone la pantalla.
 */
const ChatThread: React.FC = () => {
  const router = useRouter();
  const chat = useChatThread();
  const listRef = React.useRef<FlatList<ChatListItem>>(null);
  const lastAutoScrollKeyRef = React.useRef<string | null>(null);
  const [keyboardHeight, setKeyboardHeight] = React.useState<number>(0);
  const [viewerImageUrl, setViewerImageUrl] = React.useState<string | null>(null);
  const [offerDraftRequest, setOfferDraftRequest] = React.useState<OfferDraftRequest | null>(
    null,
  );

  const handleBack = useGoBack(`${chat.roleBasePath}/messages`);
  const bookingUuid = chat.booking?.uuid;
  const openBooking = bookingUuid
    ? () => router.push(`${chat.roleBasePath}/bookings/${bookingUuid}` as never)
    : undefined;

  // Manejo manual del teclado: subimos el contenido solo mientras el teclado
  // está visible (evita el hueco residual del KeyboardAvoidingView en edge-to-edge).
  React.useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSubscription = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
      listRef.current?.scrollToEnd({ animated: true });
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0));
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  // Baja al final solo si cambió lo último (mensaje nuevo o "escribiendo"):
  // al cargar mensajes anteriores arriba, el contenido crece y no debe saltar.
  const newestItemKey = chat.listItems[chat.listItems.length - 1]?.key;
  const autoScrollKey = `${newestItemKey}:${chat.isOtherTyping}`;
  const handleContentSizeChange = () => {
    if (lastAutoScrollKeyRef.current === autoScrollKey) return;
    lastAutoScrollKeyRef.current = autoScrollKey;
    listRef.current?.scrollToEnd({ animated: true });
  };

  const openFile = (url: string) => void WebBrowser.openBrowserAsync(url);
  const requestCounterOffer = (amount: number) =>
    setOfferDraftRequest({ amount, requestId: Date.now() });

  const renderItem = ({ item }: { item: ChatListItem }) => {
    if (item.kind === "day") return <ChatDaySeparator label={item.label} />;
    const message = item.message;
    const isMine = message.sender?.uuid === chat.myUuid;

    if (message.type === MessageType.Offer) {
      if (message.offerStatus === OfferStatus.Accepted) {
        return (
          <AgreementCard
            amount={message.offerAmount ?? 0}
            scheduledAt={chat.booking?.scheduledAt}
            startPin={chat.booking?.startPin}
            isClient={chat.isClient}
            onOpenBooking={openBooking}
          />
        );
      }
      return (
        <OfferCard
          message={message}
          isMine={isMine}
          proposerName={chat.counterpart?.firstname}
          canRespond={!chat.isClosed}
          isResponding={chat.respondingOfferUuid === message.uuid}
          onAccept={(uuid) => void chat.respondOffer(uuid, true)}
          onReject={(uuid) => void chat.respondOffer(uuid, false)}
          onCounter={requestCounterOffer}
        />
      );
    }

    return (
      <MessageBubble
        message={message}
        isMine={isMine}
        onOpenImage={setViewerImageUrl}
        onOpenFile={openFile}
        onRetry={chat.retryMessage}
        onDiscard={chat.discardMessage}
      />
    );
  };

  if (chat.isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <StatusBar style="dark" />
        <Loader label="Cargando chat…" className="flex-1" />
      </SafeAreaView>
    );
  }
  if (chat.error && !chat.conversation) {
    return (
      <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top"]}>
        <StatusBar style="dark" />
        <View className="flex-1 justify-center p-6">
          <ErrorState
            message={friendlyError(chat.error, "No se pudo abrir la conversación.")}
            onRetry={() => void chat.refetch()}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cloud" style={{ flex: 1 }} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <ChatHeader
        counterpart={chat.counterpart}
        serviceTitle={chat.booking?.service?.title ?? chat.booking?.title}
        isOtherTyping={chat.isOtherTyping}
        isConnected={chat.isConnected}
        onBack={handleBack}
        onOpenBooking={openBooking}
      />

      <View className="flex-1" style={{ paddingBottom: keyboardHeight }}>
        <FlatList
          ref={listRef}
          data={chat.listItems}
          keyExtractor={extractItemKey}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          onContentSizeChange={handleContentSizeChange}
          // Al anteponer mensajes viejos, mantiene a la vista lo que se leía.
          maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            chat.hasOlderMessages ? (
              <Button
                variant="secondary"
                loading={chat.isLoadingOlder}
                loadingText="Cargando…"
                onPress={() => void chat.loadOlderMessages()}
                className="self-center"
              >
                Ver mensajes anteriores
              </Button>
            ) : null
          }
          ListFooterComponent={
            chat.isOtherTyping ? (
              <TypingIndicator name={chat.counterpart?.firstname} />
            ) : null
          }
        />

        {chat.isClosed ? (
          <ChatClosedBanner bookingStatus={chat.booking?.status} onOpenBooking={openBooking} />
        ) : (
          <ChatComposer
            canMakeOffer={chat.canMakeOffer}
            isUploading={chat.isUploading}
            offerDraftRequest={offerDraftRequest}
            onSendText={chat.sendText}
            onSendOffer={chat.sendOffer}
            onAttach={() => void chat.pickAndSendFile()}
            onTyping={chat.notifyTyping}
          />
        )}
      </View>

      <AttachmentViewer imageUrl={viewerImageUrl} onClose={() => setViewerImageUrl(null)} />
    </SafeAreaView>
  );
};

export default ChatThread;
