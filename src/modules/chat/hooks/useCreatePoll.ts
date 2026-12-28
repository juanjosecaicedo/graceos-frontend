"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { createPoll, type CreatePollPayload } from "../api/chatPollsApi";
import { chatKeys } from "../types/chat-keys";

/** Envía una encuesta y recarga el chat y la lista para mostrarla. */
export function useCreatePoll(conversationId: number) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePollPayload) => createPoll(conversationId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.messages(conversationId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
    },
    onError: (err: Error) => toast.error(err.message || t("chat.poll.create_failed")),
  });
}
