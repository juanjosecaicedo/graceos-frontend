"use client";

import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { editChatMessage } from "../api/chatEditApi";
import { chatKeys } from "../types/chat-keys";
import { applyMessageEdit } from "../utils/edited-messages";
import type { ChatMessage, SendMessagePayload } from "../types";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;

/** Guarda el texto nuevo: se ve al instante y vuelve atrás si la API lo rechaza. */
export function useEditChatMessage(conversationId: number) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const key = chatKeys.messages(conversationId);

  return useMutation({
    retry: false,
    mutationFn: ({ message, body, mentions }: { message: ChatMessage; body: string; mentions?: SendMessagePayload["mentions"] }) =>
      editChatMessage(conversationId, message.id, body, mentions),
    onMutate: async ({ message, body }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<MsgPages>(key);
      queryClient.setQueryData<MsgPages>(key, (old) =>
        applyMessageEdit(old, message.id, body, new Date().toISOString()),
      );
      return { previous };
    },
    onError: (err: Error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
      toast.error(err.message || t("chat.edit.failed"));
    },
    onSuccess: ({ data }) => {
      queryClient.setQueryData<MsgPages>(key, (old) =>
        applyMessageEdit(old, data.id, data.body ?? "", data.edited_at ?? null, data.mentions),
      );
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
    },
  });
}
