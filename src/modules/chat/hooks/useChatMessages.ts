"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { getEcho } from "@/lib/echo";
import { playNotificationSound } from "@/lib/sound";
import { useAuth } from "@/context/auth-context";
import { chatApi } from "../api/chatApi";
import { chatKeys } from "../types/chat-keys";
import type { ChatMessage, Conversation } from "../types";

export function useChatMessages(conversationId: number | null) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Infinite query for message history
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
      return chatApi.getMessages(conversationId, {
        per_page: 30,
        before_id: pageParam,
      });
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => {
      // In backward pagination, the next pageParam is the ID of the oldest message in lastPage
      if (!lastPage?.data || lastPage.data.length === 0) return undefined;
      const oldestMessage = lastPage.data[lastPage.data.length - 1];
      return oldestMessage ? oldestMessage.id : undefined;
    },
    enabled: Boolean(conversationId),
  });

  // Flatten messages and sort chronologically (oldest first for display in MessageScroller)
  const messages: ChatMessage[] = useMemo(() => {
    if (!data?.pages) return [];
    const all = data.pages.flatMap((page) => page.data);
    // Eliminate duplicates by id
    const unique = Array.from(new Map(all.map((m) => [m.id, m])).values());
    // Sort ascending by ID/creation time
    return unique.sort((a, b) => a.id - b.id);
  }, [data]);

  // Mark conversation as read
  const markAsReadMutation = useMutation({
    mutationFn: () => {
      if (!conversationId) return Promise.resolve({ message: "" });
      return chatApi.markAsRead(conversationId);
    },
    onSuccess: () => {
      // Update unread_count to 0 in conversations list
      queryClient.setQueryData<Conversation[]>(chatKeys.conversations(), (old) => {
        if (!old || !conversationId) return old;
        return old.map((c) => (c.id === conversationId ? { ...c, unread_count: 0 } : c));
      });
    },
  });

  // Mark as read when opening conversation
  useEffect(() => {
    if (conversationId) {
      markAsReadMutation.mutate();
    }
  }, [conversationId]);

  // Real-time channel listener for active conversation
  useEffect(() => {
    if (!conversationId || !user?.id || typeof window === "undefined") return;

    const echo = getEcho();
    if (!echo) return;

    const channelName = `chat.conversation.${conversationId}`;
    const channel = echo.private(channelName);

    const handleIncomingMessage = (payload: any) => {
      const message: ChatMessage = payload.data || payload;
      if (!message || message.conversation_id !== conversationId) return;

      queryClient.setQueryData(chatKeys.messages(conversationId), (oldData: any) => {
        if (!oldData?.pages || oldData.pages.length === 0) {
          return { pages: [{ data: [message] }], pageParams: [undefined] };
        }

        // Check if message already exists
        const exists = oldData.pages.some((page: any) =>
          page.data.some((m: ChatMessage) => m.id === message.id)
        );
        if (exists) return oldData;

        // Prepend to the first page (which holds newest messages)
        const newPages = [...oldData.pages];
        newPages[0] = {
          ...newPages[0],
          data: [message, ...newPages[0].data],
        };

        return { ...oldData, pages: newPages };
      });

      // If message is from other user, play sound & mark as read immediately
      if (message.sender_id !== user.id) {
        try {
          playNotificationSound();
        } catch {
          // ignore
        }
        markAsReadMutation.mutate();
      }
    };

    const handleMessageRead = (payload: any) => {
      const data = payload?.data || payload;
      const readerId = data?.reader_id;
      const lastReadMessageId = data?.last_read_message_id;

      if (!readerId || readerId === user?.id) return;

      queryClient.setQueryData(chatKeys.messages(conversationId), (oldData: any) => {
        if (!oldData?.pages) return oldData;

        const updatedPages = oldData.pages.map((page: any) => ({
          ...page,
          data: page.data.map((m: ChatMessage) => {
            if (m.sender_id === user?.id) {
              if (!lastReadMessageId || m.id <= lastReadMessageId) {
                return { ...m, is_read: true };
              }
            }
            return m;
          }),
        }));

        return { ...oldData, pages: updatedPages };
      });
    };

    const handleWhisperTyping = (data: { userId: number; isTyping: boolean }) => {
      if (data.userId === user.id) return;

      setIsOtherUserTyping(data.isTyping);

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (data.isTyping) {
        typingTimeoutRef.current = setTimeout(() => {
          setIsOtherUserTyping(false);
        }, 3000);
      }
    };

    channel
      .listen(".message.sent", handleIncomingMessage)
      .listen("ChatMessageSent", handleIncomingMessage)
      .listen(".message.read", handleMessageRead)
      .listen("ChatMessageRead", handleMessageRead)
      .listenForWhisper("typing", handleWhisperTyping);

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      channel.stopListening(".message.sent", handleIncomingMessage);
      channel.stopListening("ChatMessageSent", handleIncomingMessage);
      channel.stopListening(".message.read", handleMessageRead);
      channel.stopListening("ChatMessageRead", handleMessageRead);
      channel.stopListeningForWhisper("typing", handleWhisperTyping);
      echo.leave(channelName);
    };
  }, [conversationId, user?.id, queryClient]);

  // Send typing whisper to other participant
  const sendTypingWhisper = useCallback(
    // eslint-disable-next-line react-hooks/preserve-manual-memoization
    (isTyping: boolean) => {
      if (!conversationId || !user?.id || typeof window === "undefined") return;
      const echo = getEcho();
      if (!echo) return;

      try {
        echo.private(`chat.conversation.${conversationId}`).whisper("typing", {
          userId: user.id,
          isTyping,
        });
      } catch {
        // Whispers fail silently if not supported
      }
    },
    [conversationId, user?.id]
  );

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: (payload: { body?: string; attachments?: File[] }) => {
      if (!conversationId) throw new Error("No conversation selected");
      return chatApi.sendMessage(conversationId, payload);
    },
    onSuccess: (response) => {
      const message = response.data;
      if (!conversationId || !message) return;

      queryClient.setQueryData(chatKeys.messages(conversationId), (oldData: any) => {
        if (!oldData?.pages || oldData.pages.length === 0) {
          return { pages: [{ data: [message] }], pageParams: [undefined] };
        }

        const exists = oldData.pages.some((page: any) =>
          page.data.some((m: ChatMessage) => m.id === message.id)
        );
        if (exists) return oldData;

        const newPages = [...oldData.pages];
        newPages[0] = {
          ...newPages[0],
          data: [message, ...newPages[0].data],
        };

        return { ...oldData, pages: newPages };
      });

      // Update latest message in conversations list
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

  return {
    messages,
    isLoading,
    isError,
    fetchOlderMessages: fetchNextPage,
    hasOlderMessages: Boolean(hasNextPage),
    isFetchingOlderMessages: isFetchingNextPage,
    sendMessage: sendMessageMutation.mutateAsync,
    isSending: sendMessageMutation.isPending,
    isOtherUserTyping,
    sendTypingWhisper,
    markAsRead: markAsReadMutation.mutate,
  };
}
