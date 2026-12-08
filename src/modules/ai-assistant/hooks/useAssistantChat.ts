import { useMemo } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { assistantKeys } from "../types";

/**
 * useChat wired to the Laravel assistant. The server keeps the history, so each
 * request carries only the conversation id and the newest message.
 */
export function useAssistantChat(conversationId: string, initialMessages: UIMessage[]) {
  const { locale } = useTranslation();
  const queryClient = useQueryClient();

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/ai/assistant/chat",
        headers: { "Accept-Language": locale },
        prepareSendMessagesRequest: ({ id, messages }) => ({
          body: { conversation_id: id, message: messages[messages.length - 1] },
        }),
      }),
    [locale]
  );

  return useChat({
    id: conversationId,
    messages: initialMessages,
    transport,
    onFinish: () => queryClient.invalidateQueries({ queryKey: assistantKeys.conversations() }),
  });
}
