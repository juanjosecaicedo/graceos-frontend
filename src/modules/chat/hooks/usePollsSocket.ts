"use client";

import { useEffect } from "react";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { getEcho } from "@/lib/echo";
import { chatKeys } from "../types/chat-keys";
import { applyPoll } from "../utils/polls";
import type { ChatMessage } from "../types";
import type { ChatPinsResponse, ChatPin, ChatPoll } from "../types/poll";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;
type PollPayload = { id?: number; poll?: ChatPoll };
type PinsPayload = { pinned?: ChatPin[] };

/** Votos y mensajes fijados que otros cambian mientras el chat está abierto. */
export function usePollsSocket(convId: number | null) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!convId || typeof window === "undefined") return;
    const echo = getEcho();
    if (!echo) return;

    const channel = echo.private(`chat.conversation.${convId}`);
    const onPoll = (payload: PollPayload) => {
      if (!payload?.id || !payload.poll) return;
      queryClient.setQueryData<MsgPages>(chatKeys.messages(convId), (old) => applyPoll(old, payload.id!, payload.poll!));
    };
    const onPins = (payload: PinsPayload) => {
      queryClient.setQueryData<{ data: ChatPinsResponse }>(chatKeys.pins(convId), (old) =>
        old ? { data: { ...old.data, pinned: payload?.pinned ?? [] } } : old);
      queryClient.invalidateQueries({ queryKey: chatKeys.messages(convId) });
    };

    channel.listen(".message.poll", onPoll);
    channel.listen(".pins.changed", onPins);
    return () => {
      channel.stopListening(".message.poll", onPoll);
      channel.stopListening(".pins.changed", onPins);
    };
  }, [convId, queryClient]);
}
