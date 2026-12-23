"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { getEcho } from "@/lib/echo";
import { playNotificationSound } from "@/lib/sound";
import { useAuth } from "@/context/auth-context";
import { chatKeys } from "../types/chat-keys";
import { isConversationOpen } from "../utils/open-conversations";
import type { ChatMessage, Conversation } from "../types";

const handledIncomingMessageIds = new Set<number>();

interface IncomingPayload {
  data?: ChatMessage;
  [key: string]: unknown;
}

interface ReadPayload {
  data?: { conversation_id?: number; reader_id?: number; last_read_message_id?: number };
  conversation_id?: number;
  reader_id?: number;
  last_read_message_id?: number;
}

export function useChatGlobalListener(enableListener = true) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enableListener || !user?.id || typeof window === "undefined") return;
    const echo = getEcho();
    if (!echo) return;

    const userChannel = echo.private(`users.${user.id}`);

    const handleIncoming = (payload: IncomingPayload) => {
      const message: ChatMessage | undefined = payload.data || (payload as unknown as ChatMessage);
      if (!message || message.sender_id === user.id) return;
      if (handledIncomingMessageIds.has(message.id)) return;
      handledIncomingMessageIds.add(message.id);
      setTimeout(() => handledIncomingMessageIds.delete(message.id), 10000);
      const isActive = isConversationOpen(message.conversation_id);
      queryClient.setQueryData<Conversation[]>(chatKeys.conversations(), (old) => {
        if (!old) return old;
        const index = old.findIndex((c) => c.id === message.conversation_id);
        if (index !== -1) {
          const updated = [...old];
          const conv = { ...updated[index] };
          conv.latest_message = message;
          conv.last_message_at = message.created_at;
          if (!isActive) conv.unread_count = (conv.unread_count || 0) + 1;
          updated.splice(index, 1);
          return [conv, ...updated];
        }
        queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
        return old;
      });

      if (message.type === "system" && !isActive) return;
      try { playNotificationSound(); } catch {}

      if (isActive) {
        queryClient.invalidateQueries({ queryKey: chatKeys.messages(message.conversation_id) });
      } else {
        const sender = message.sender?.name || t("chat.notifications.new_message");
        const preview = message.body || (message.type === "sticker" ? t("chat.sticker.label") : message.attachments?.length ? t("chat.notifications.attachment") : "");
        toast.info(sender, { description: preview, duration: 4000 });
      }
    };

    const handleRead = (payload: ReadPayload) => {
      const data = payload?.data || payload;
      const conversationId = data?.conversation_id;
      if (!conversationId || data?.reader_id === user.id) return;
      queryClient.setQueryData<Conversation[]>(chatKeys.conversations(), (old) => {
        if (!old) return old;
        return old.map((conv) => {
          if (conv.id === conversationId && conv.latest_message?.sender_id === user.id) {
            return { ...conv, latest_message: { ...conv.latest_message, is_read: true } };
          }
          return conv;
        });
      });
    };

    userChannel
      .listen(".message.sent", handleIncoming).listen("ChatMessageSent", handleIncoming)
      .listen(".message.read", handleRead).listen("ChatMessageRead", handleRead);

    return () => {
      userChannel.stopListening(".message.sent", handleIncoming).stopListening("ChatMessageSent", handleIncoming)
        .stopListening(".message.read", handleRead).stopListening("ChatMessageRead", handleRead);
    };
  }, [user?.id, enableListener, queryClient, t]);
}
