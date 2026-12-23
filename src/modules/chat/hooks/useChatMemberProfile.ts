"use client";

import { useQuery } from "@tanstack/react-query";
import { chatExtrasApi } from "../api/chatExtrasApi";
import { chatKeys } from "../types/chat-keys";

export function useChatMemberProfile(conversationId: number, memberId: number | null) {
  return useQuery({
    queryKey: chatKeys.memberProfile(conversationId, memberId ?? 0),
    queryFn: () => chatExtrasApi.getMemberProfile(conversationId, memberId!),
    enabled: memberId !== null,
  });
}
