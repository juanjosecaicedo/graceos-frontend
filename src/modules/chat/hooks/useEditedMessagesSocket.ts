"use client";

import { useEffect } from "react";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { getEcho } from "@/lib/echo";
import { chatKeys } from "../types/chat-keys";
import { applyMessageEdit } from "../utils/edited-messages";
import type { ChatMention, ChatMessage } from "../types";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;
type EditedPayload = { id?: number; body?: string | null; edited_at?: string | null; mentions?: ChatMention[] };

/**
 * Pone el texto nuevo de los mensajes que otros editan. Solo deja de escuchar:
 * salir del canal es cosa de useChatConversationSocket.
 */
export function useEditedMessagesSocket(convId: number | null) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!convId || typeof window === "undefined") return;
    const echo = getEcho();
    if (!echo) return;

    const channel = echo.private(`chat.conversation.${convId}`);
    const onEdited = (payload: EditedPayload) => {
      if (!payload?.id) return;
      queryClient.setQueryData<MsgPages>(chatKeys.messages(convId), (old) =>
        applyMessageEdit(old, payload.id!, payload.body ?? "", payload.edited_at ?? null, payload.mentions),
      );
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
    };

    channel.listen(".message.edited", onEdited);
    return () => {
      channel.stopListening(".message.edited", onEdited);
    };
  }, [convId, queryClient]);
}
