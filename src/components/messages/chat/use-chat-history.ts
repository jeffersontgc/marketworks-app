import React from "react";
import { useApolloClient } from "@apollo/client";
import { useToast } from "@/context/toast";
import { friendlyError } from "@/lib/errors";
import { CHAT_MESSAGES_PAGE_SIZE } from "@/utils/data";
import { CONVERSATION_MESSAGES_PAGE } from "@/utils/querys";
import type { ChatMessage, ChatMessagesPage } from "./chat.types";

/**
 * Historial paginado del hilo: "ver mensajes anteriores" trae la página previa
 * al mensaje más antiguo que se muestra. La primera página la trae el detalle
 * de la conversación.
 */
export const useChatHistory = (
  conversationUuid: string | undefined,
  latestPage: ChatMessagesPage | undefined,
) => {
  const apollo = useApolloClient();
  const toast = useToast();
  const [olderMessages, setOlderMessages] = React.useState<ChatMessage[]>([]);
  const [hasMoreOlder, setHasMoreOlder] = React.useState<boolean | null>(null);
  const [isLoadingOlder, setIsLoadingOlder] = React.useState<boolean>(false);

  const latestMessages = latestPage?.data;
  const oldestUuid = olderMessages[0]?.uuid ?? latestMessages?.[0]?.uuid;
  const hasOlderMessages = hasMoreOlder ?? latestPage?.hasMore ?? false;

  const loadOlderMessages = React.useCallback(async () => {
    if (!conversationUuid || !oldestUuid || isLoadingOlder || !hasOlderMessages) return;
    setIsLoadingOlder(true);
    try {
      const { data } = await apollo.query<{
        conversation: { messagePage: ChatMessagesPage } | null;
      }>({
        query: CONVERSATION_MESSAGES_PAGE,
        variables: {
          uuid: conversationUuid,
          take: CHAT_MESSAGES_PAGE_SIZE,
          beforeUuid: oldestUuid,
        },
        // Fuera de la caché: escribir `conversation` aquí pisaría el detalle del hilo.
        fetchPolicy: "no-cache",
      });
      const page = data.conversation?.messagePage;
      if (!page) return;
      // La primera vez se congela también la página reciente actual: si luego
      // se recarga y "avanza", lo que quedó en medio no desaparece del hilo.
      setOlderMessages((previous) => [
        ...page.data,
        ...(previous.length > 0 ? previous : (latestMessages ?? [])),
      ]);
      setHasMoreOlder(page.hasMore);
    } catch (err) {
      toast.error(friendlyError(err, "No se pudieron cargar los mensajes anteriores."));
    } finally {
      setIsLoadingOlder(false);
    }
  }, [apollo, toast, conversationUuid, oldestUuid, isLoadingOlder, hasOlderMessages, latestMessages]);

  return { olderMessages, hasOlderMessages, isLoadingOlder, loadOlderMessages };
};
