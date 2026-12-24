"use client";

import { useEffect } from "react";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { getEcho } from "@/lib/echo";
import { chatKeys } from "../types/chat-keys";
import { applyReactions } from "../utils/reactions";
import type { ChatMessage } from "../types";
import type { ChatReaction } from "../types/reaction";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;
type ReactedPayload = { id?: number; reactions?: ChatReaction[] };

/** Pone las reacciones que otros cambian mientras el chat está abierto. */
export function useReactionsSocket(convId: number | null) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!convId || typeof window === "undefined") return;
    const echo = getEcho();
    if (!echo) return;

    const channel = echo.private(`chat.conversation.${convId}`);
    const onReacted = (payload: ReactedPayload) => {
      if (!payload?.id) return;
      queryClient.setQueryData<MsgPages>(chatKeys.messages(convId), (old) =>
        applyReactions(old, payload.id!, payload.reactions ?? []));
    };

    channel.listen(".message.reacted", onReacted);
    return () => {
      channel.stopListening(".message.reacted", onReacted);
    };
  }, [convId, queryClient]);
}
