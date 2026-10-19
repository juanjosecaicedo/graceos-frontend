"use client";

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { getEcho } from "@/lib/echo";
import { playNotificationSound } from "@/lib/sound";
import { useAuth } from "@/context/auth-context";
import { chatApi } from "../api/chatApi";
import { chatKeys } from "../types/chat-keys";
import type { ChatMessage, Conversation } from "../types";

export interface UseConversationsOptions {
  activeConversationId?: number | null;
  enableListener?: boolean;
}

// Module-level deduplication to prevent duplicate handling across components
const handledIncomingMessageIds = new Set<number>();

export function useConversations(optionsOrActiveId?: number | null | UseConversationsOptions) {
  const options: UseConversationsOptions =
    typeof optionsOrActiveId === "number" || optionsOrActiveId === null || optionsOrActiveId === undefined
      ? { activeConversationId: optionsOrActiveId, enableListener: true }
      : { enableListener: true, ...optionsOrActiveId };

  const { activeConversationId, enableListener = true } = options;
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const {
    data: conversations = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: chatKeys.conversations(),
    queryFn: () => chatApi.getConversations(),
    staleTime: 1000 * 30, // 30 seconds
  });

  const createConversationMutation = useMutation({
    mutationFn: (targetUserId: number) => chatApi.createConversation(targetUserId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
      return data.conversation;
    },
    onError: (err: Error) => {
      toast.error(err.message || t("chat.errors.start_conversation_failed"));
    },
  });

  // Global listener for incoming messages on user channel
  useEffect(() => {
    if (!enableListener || !user?.id || typeof window === "undefined") return;

    const echo = getEcho();
    if (!echo) return;

    const channelName = `users.${user.id}`;
    const userChannel = echo.private(channelName);

    const handleIncomingMessage = (payload: any) => {
      const message: ChatMessage = payload.data || payload;
      if (!message || message.sender_id === user.id) return;

      // Prevent duplicate processing across multiple mounted components
      if (handledIncomingMessageIds.has(message.id)) {
        return;
      }
      handledIncomingMessageIds.add(message.id);
      setTimeout(() => {
        handledIncomingMessageIds.delete(message.id);
      }, 10000);

      // Update conversations cache optimistically
      queryClient.setQueryData<Conversation[]>(chatKeys.conversations(), (old) => {
        if (!old) return old;
        const index = old.findIndex((c) => c.id === message.conversation_id);
        const isActive = activeConversationId === message.conversation_id;

        if (index !== -1) {
          const updated = [...old];
          const conv = { ...updated[index] };
          conv.latest_message = message;
          conv.last_message_at = message.created_at;
          if (!isActive) {
            conv.unread_count = (conv.unread_count || 0) + 1;
          }
          // Move to top
          updated.splice(index, 1);
          return [conv, ...updated];
        }

        // New conversation, trigger full refetch
        queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
        return old;
      });

      // Play sound for all incoming messages from other users
      try {
        playNotificationSound();
      } catch {
        // ignore
      }

      // If this conversation is currently open, invalidate to refresh messages
      if (activeConversationId === message.conversation_id) {
        queryClient.invalidateQueries({ queryKey: chatKeys.messages(message.conversation_id) });
      } else {
        // Show Toast alert when outside the conversation
        const senderName = message.sender?.name || t("chat.notifications.new_message");
        const preview = message.body || (message.attachments?.length ? t("chat.notifications.attachment") : "");
        toast.info(senderName, {
          description: preview,
          duration: 4000,
        });
      }
    };

    const handleMessageRead = (payload: any) => {
      const data = payload?.data || payload;
      const conversationId = data?.conversation_id;
      const readerId = data?.reader_id;
      if (!conversationId || readerId === user.id) return;

      queryClient.setQueryData<Conversation[]>(chatKeys.conversations(), (old) => {
        if (!old) return old;
        return old.map((conv) => {
          if (conv.id === conversationId) {
            if (conv.latest_message && conv.latest_message.sender_id === user.id) {
              return {
                ...conv,
                latest_message: {
                  ...conv.latest_message,
                  is_read: true,
                },
              };
            }
          }
          return conv;
        });
      });
    };

    userChannel
      .listen(".message.sent", handleIncomingMessage)
      .listen("ChatMessageSent", handleIncomingMessage)
      .listen(".message.read", handleMessageRead)
      .listen("ChatMessageRead", handleMessageRead);

    return () => {
      userChannel.stopListening(".message.sent", handleIncomingMessage);
      userChannel.stopListening("ChatMessageSent", handleIncomingMessage);
      userChannel.stopListening(".message.read", handleMessageRead);
      userChannel.stopListening("ChatMessageRead", handleMessageRead);
    };
  }, [user?.id, activeConversationId, enableListener, queryClient, t]);

  const totalUnreadCount = conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0);

  return {
    conversations,
    isLoading,
    isError,
    refetch,
    totalUnreadCount,
    createConversation: createConversationMutation.mutateAsync,
    isCreatingConversation: createConversationMutation.isPending,
  };
}

export function useChatUnreadCount() {
  const { totalUnreadCount } = useConversations({ enableListener: false });
  return totalUnreadCount;
}
