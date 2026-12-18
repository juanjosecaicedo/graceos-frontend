"use client";

import { useEffect } from "react";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { getEcho } from "@/lib/echo";
import { chatKeys } from "../types/chat-keys";
import { markMessageDeleted } from "../utils/deleted-messages";
import type { ChatMessage } from "../types";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;
type DeletedPayload = { id?: number; data?: { id?: number } };

/**
 * Cambia por el aviso los mensajes que otros eliminan para todos. Solo deja de
 * escuchar: salir del canal es cosa de useChatConversationSocket.
 */
export function useDeletedMessagesSocket(convId: number | null) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!convId || typeof window === "undefined") return;
    const echo = getEcho();
    if (!echo) return;

    const channel = echo.private(`chat.conversation.${convId}`);
    const onDeleted = (payload: DeletedPayload) => {
      const id = payload?.data?.id ?? payload?.id;
      if (!id) return;
      queryClient.setQueryData<MsgPages>(chatKeys.messages(convId), (old) => markMessageDeleted(old, id));
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
    };

    channel.listen(".message.deleted", onDeleted);
    return () => {
      channel.stopListening(".message.deleted", onDeleted);
    };
  }, [convId, queryClient]);
}
