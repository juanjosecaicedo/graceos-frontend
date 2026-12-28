"use client";

import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { votePoll } from "../api/chatPollsApi";
import { chatKeys } from "../types/chat-keys";
import { applyPoll, withMyVotes } from "../utils/polls";
import type { ChatMessage } from "../types";
import type { ChatPoll } from "../types/poll";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;
type Vars = { messageId: number; poll: ChatPoll; optionIds: number[] };

/** El voto se ve al instante; vuelve atrás si la API lo rechaza. */
export function useVotePoll(conversationId: number) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = chatKeys.messages(conversationId);

  return useMutation({
    mutationFn: ({ messageId, optionIds }: Vars) => votePoll(conversationId, messageId, optionIds),
    onMutate: async ({ messageId, poll, optionIds }: Vars) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<MsgPages>(key);
      const me = { id: user?.id ?? 0, name: user?.name ?? "" };
      queryClient.setQueryData<MsgPages>(key, (old) => applyPoll(old, messageId, withMyVotes(poll, me, optionIds)));
      return { previous };
    },
    onError: (err: Error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
      toast.error(err.message || t("chat.poll.vote_failed"));
    },
    onSuccess: (response) => {
      queryClient.setQueryData<MsgPages>(key, (old) => applyPoll(old, response.data.id, response.data.poll));
    },
  });
}
