"use client";

import { useQuery } from "@tanstack/react-query";
import { getMentionable } from "../api/chatMentionsApi";
import { chatKeys } from "../types/chat-keys";

/** Quienes se pueden mencionar en el chat; solo se pide en grupos y canales. */
export function useMentionable(conversationId: number | null, enabled: boolean) {
  return useQuery({
    queryKey: chatKeys.mentionable(conversationId ?? 0),
    queryFn: () => getMentionable(conversationId!),
    enabled: enabled && !!conversationId,
    staleTime: 1000 * 60,
  });
}
