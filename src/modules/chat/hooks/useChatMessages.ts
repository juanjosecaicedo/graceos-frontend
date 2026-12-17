"use client";

import { useEffect, useMemo, useCallback } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { playNotificationSound } from "@/lib/sound";
import { chatApi } from "../api/chatApi";
import { chatKeys } from "../types/chat-keys";
import { useChatConversationSocket } from "./useChatConversationSocket";
import { useSendChatMessage } from "./useSendChatMessage";
import type { ChatMessage, Conversation } from "../types";

const PAGE_SIZE = 30;
const MAX_PAGES_TO_FIND = 20;

export function useChatMessages(conversationId: number | null) {
  const queryClient = useQueryClient();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
  } = useInfiniteQuery({
    queryKey: chatKeys.messages(conversationId || 0),
    queryFn: async ({ pageParam }) => {
      if (!conversationId) return { data: [] };
      return chatApi.getMessages(conversationId, { per_page: PAGE_SIZE, before_id: pageParam });
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => {
      if (!lastPage?.data || lastPage.data.length < PAGE_SIZE) return undefined;
      const oldest = lastPage.data[lastPage.data.length - 1];
      return oldest ? oldest.id : undefined;
    },
    enabled: Boolean(conversationId),
  });

  const messages: ChatMessage[] = useMemo(() => {
    if (!data?.pages) return [];
    const all = data.pages.flatMap((page) => page.data);
    const unique = Array.from(new Map(all.map((m) => [m.id, m])).values());
    return unique.sort((a, b) => a.id - b.id);
  }, [data]);

  const loadMessage = useCallback(async (messageId: number) => {
    let pages = data?.pages ?? [];
    for (let i = 0; i < MAX_PAGES_TO_FIND; i++) {
      if (pages.some((page) => page.data.some((m) => m.id === messageId))) return true;
      const result = await fetchNextPage();
      const next = result.data?.pages ?? [];
      if (result.isError || next.length <= pages.length) return false;
      pages = next;
    }
    return false;
  }, [data, fetchNextPage]);

  const markAsReadMutation = useMutation({
    mutationFn: () => {
      if (!conversationId) return Promise.resolve({ message: "" });
      return chatApi.markAsRead(conversationId);
    },
    onSuccess: () => {
      queryClient.setQueryData<Conversation[]>(chatKeys.conversations(), (old) => {
        if (!old || !conversationId) return old;
        return old.map((c) => (c.id === conversationId ? { ...c, unread_count: 0 } : c));
      });
    },
  });

  const { mutate: markAsRead } = markAsReadMutation;

  useEffect(() => {
    if (conversationId) markAsRead();
  }, [conversationId, markAsRead]);

  const handleIncomingOther = useCallback(() => {
    try { playNotificationSound(); } catch {}
    markAsRead();
  }, [markAsRead]);

  const { isOtherUserTyping, sendTypingWhisper } = useChatConversationSocket(conversationId, handleIncomingOther);
  const sendMessageMutation = useSendChatMessage(conversationId);

  return {
    messages,
    isLoading,
    isError,
    loadMessage,
    fetchOlderMessages: fetchNextPage,
    hasOlderMessages: Boolean(hasNextPage),
    isFetchingOlderMessages: isFetchingNextPage,
    sendMessage: sendMessageMutation.mutateAsync,
    isSending: sendMessageMutation.isPending,
    isOtherUserTyping,
    sendTypingWhisper,
    markAsRead,
  };
}
