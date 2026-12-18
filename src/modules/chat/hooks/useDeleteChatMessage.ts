"use client";

import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { chatApi } from "../api/chatApi";
import { chatKeys } from "../types/chat-keys";
import { markMessageDeleted, removeMessage } from "../utils/deleted-messages";
import type { ChatMessage, DeleteScope } from "../types";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;

export function useDeleteChatMessage(conversationId: number) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: ({ message, scope }: { message: ChatMessage; scope: DeleteScope }) =>
      chatApi.deleteMessage(conversationId, message.id, scope),
    onSuccess: (_, { message, scope }) => {
      queryClient.setQueryData<MsgPages>(chatKeys.messages(conversationId), (old) =>
        scope === "everyone" ? markMessageDeleted(old, message.id) : removeMessage(old, message.id),
      );
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
      toast.success(t(scope === "everyone" ? "chat.delete.done_everyone" : "chat.delete.done_me"));
    },
    onError: (err: Error) => {
      toast.error(err.message || t("chat.delete.failed"));
    },
  });
}
