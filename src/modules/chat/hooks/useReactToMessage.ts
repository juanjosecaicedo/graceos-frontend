"use client";

import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { reactToMessage } from "../api/chatReactionsApi";
import { chatKeys } from "../types/chat-keys";
import { applyReactions, withMyReaction } from "../utils/reactions";
import type { ChatMessage } from "../types";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;
type Vars = { message: ChatMessage; emoji: string | null };

/** La reacción se ve al instante; vuelve atrás si la API la rechaza. */
export function useReactToMessage(conversationId: number) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = chatKeys.messages(conversationId);

  return useMutation({
    mutationFn: ({ message, emoji }: Vars) => reactToMessage(conversationId, message.id, emoji),
    onMutate: async ({ message, emoji }: Vars) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<MsgPages>(key);
      const me = { id: user?.id ?? 0, name: user?.name ?? "" };
      queryClient.setQueryData<MsgPages>(key, (old) =>
        applyReactions(old, message.id, withMyReaction(message.reactions, me, emoji)));
      return { previous };
    },
    onError: (err: Error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
      toast.error(err.message || t("chat.reactions.failed"));
    },
    onSuccess: (response) => {
      queryClient.setQueryData<MsgPages>(key, (old) =>
        applyReactions(old, response.data.id, response.data.reactions));
    },
  });
}
