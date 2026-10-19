"use client";

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getEcho } from "@/lib/echo";
import { playNotificationSound } from "@/lib/sound";
import { useAuth } from "@/context/auth-context";
import { chatApi } from "../api/chatApi";
import { chatKeys } from "../types/chat-keys";
import type { ChatMessage, Conversation } from "../types";

export function useConversations(activeConversationId?: number | null) {
  const { user } = useAuth();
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
      toast.error(err.message || "Error al iniciar la conversación");
    },
  });

  // Global listener for incoming messages on user channel
  useEffect(() => {
    if (!user?.id || typeof window === "undefined") return;

    const echo = getEcho();
    if (!echo) return;

    const channelName = `users.${user.id}`;
    const userChannel = echo.private(channelName);

    const handleIncomingMessage = (payload: any) => {
      const message: ChatMessage = payload.data || payload;
      if (!message || message.sender_id === user.id) return;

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
        const senderName = message.sender?.name || "Nuevo mensaje";
        const preview = message.body || (message.attachments?.length ? "Archivo adjunto" : "");
        toast.info(senderName, {
          description: preview,
          duration: 4000,
        });
      }
    };

    userChannel
      .listen(".message.sent", handleIncomingMessage)
      .listen("ChatMessageSent", handleIncomingMessage);

    return () => {
      echo.leave(channelName);
    };
  }, [user?.id, activeConversationId, queryClient]);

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
