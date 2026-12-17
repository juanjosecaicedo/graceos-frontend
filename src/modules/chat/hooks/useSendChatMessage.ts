"use client";

import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { chatApi } from "../api/chatApi";
import { chatKeys } from "../types/chat-keys";
import type { ChatMessage, Conversation, SendMessagePayload } from "../types";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;

export function useSendChatMessage(conversationId: number | null) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    // Un reintento automático podría enviar dos veces el mismo mensaje.
    retry: false,
    mutationFn: (payload: SendMessagePayload) => {
      if (!conversationId) throw new Error("No conversation selected");
      return chatApi.sendMessage(conversationId, payload);
    },
    onSuccess: (response) => {
      const message = response.data;
      if (!conversationId || !message) return;

      queryClient.setQueryData<MsgPages>(chatKeys.messages(conversationId), (oldData) => {
        if (!oldData?.pages?.length) return { pages: [{ data: [message] }], pageParams: [undefined] };
        if (oldData.pages.some((page) => page.data.some((m) => m.id === message.id))) return oldData;

        const newPages = [...oldData.pages];
        newPages[0] = { ...newPages[0], data: [message, ...newPages[0].data] };
        return { ...oldData, pages: newPages };
      });

      queryClient.setQueryData<Conversation[]>(chatKeys.conversations(), (old) => {
        if (!old) return old;
        const index = old.findIndex((c) => c.id === conversationId);
        if (index === -1) return old;
        const updated = [...old];
        const conv = { ...updated[index], latest_message: message, last_message_at: message.created_at };
        updated.splice(index, 1);
        return [conv, ...updated];
      });
    },
    onError: (err: Error) => {
      toast.error(err.message || t("chat.errors.send_message_failed"));
    },
  });
}
