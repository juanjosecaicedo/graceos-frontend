"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { getEcho } from "@/lib/echo";
import { useAuth } from "@/context/auth-context";
import { chatKeys } from "../types/chat-keys";
import { useDeletedMessagesSocket } from "./useDeletedMessagesSocket";
import type { ChatMessage } from "../types";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;

type IncomingPayload = { data?: ChatMessage; [key: string]: unknown };
type ReadPayload = {
  data?: { conversation_id?: number; reader_id?: number; last_read_message_id?: number };
  conversation_id?: number; reader_id?: number; last_read_message_id?: number;
};

export function useChatConversationSocket(
  convId: number | null,
  onIncomingOtherMessage?: () => void
) {
  const { user } = useAuth();
  const userId = user?.id;
  const userName = user?.name;
  const queryClient = useQueryClient();
  const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);
  const typingTimer = useRef<NodeJS.Timeout | null>(null);
  useDeletedMessagesSocket(convId);

  useEffect(() => {
    if (!convId || !userId || typeof window === "undefined") return;
    const echo = getEcho();
    if (!echo) return;

    const channel = echo.private(`chat.conversation.${convId}`);

    const onMsg = (payload: IncomingPayload) => {
      const msg: ChatMessage | undefined = payload.data || (payload as unknown as ChatMessage);
      if (!msg || msg.conversation_id !== convId) return;
      queryClient.setQueryData<MsgPages>(chatKeys.messages(convId), (old) => {
        if (!old?.pages?.length) return { pages: [{ data: [msg] }], pageParams: [undefined] };
        if (old.pages.some((p) => p.data.some((m) => m.id === msg.id))) return old;
        const newPages = [...old.pages];
        newPages[0] = { ...newPages[0], data: [msg, ...newPages[0].data] };
        return { ...old, pages: newPages };
      });
      if (msg.sender_id !== userId) onIncomingOtherMessage?.();
      if (msg.type === "system") {
        queryClient.invalidateQueries({ queryKey: chatKeys.people(convId) });
        queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
      }
    };

    const onRead = (payload: ReadPayload) => {
      const data = payload?.data || payload;
      const lastId = data?.last_read_message_id;
      if (!data?.reader_id || data.reader_id === userId) return;
      queryClient.setQueryData<MsgPages>(chatKeys.messages(convId), (old) => {
        if (!old?.pages) return old;
        return {
          ...old,
          pages: old.pages.map((p) => ({
            ...p,
            data: p.data.map((m) => m.sender_id === userId && (!lastId || m.id <= lastId) ? { ...m, is_read: true } : m),
          })),
        };
      });
    };

    const onTyping = (data: { userId: number; isTyping: boolean }) => {
      if (data.userId === userId) return;
      setIsOtherUserTyping(data.isTyping);
      if (typingTimer.current) clearTimeout(typingTimer.current);
      if (data.isTyping) typingTimer.current = setTimeout(() => setIsOtherUserTyping(false), 3000);
    };

    channel
      .listen(".message.sent", onMsg).listen("ChatMessageSent", onMsg)
      .listen(".message.read", onRead).listen("ChatMessageRead", onRead)
      .listenForWhisper("typing", onTyping);

    return () => {
      if (typingTimer.current) clearTimeout(typingTimer.current);
      channel.stopListening(".message.sent", onMsg).stopListening("ChatMessageSent", onMsg)
        .stopListening(".message.read", onRead).stopListening("ChatMessageRead", onRead)
        .stopListeningForWhisper("typing", onTyping);
      echo.leave(`chat.conversation.${convId}`);
    };
  }, [convId, userId, queryClient, onIncomingOtherMessage]);

  const sendTypingWhisper = useCallback((isTyping: boolean) => {
    if (!convId || !userId || typeof window === "undefined") return;
    try {
      getEcho()?.private(`chat.conversation.${convId}`).whisper("typing", { userId, name: userName, isTyping });
    } catch {}
  }, [convId, userId, userName]);

  return { isOtherUserTyping, sendTypingWhisper };
}
