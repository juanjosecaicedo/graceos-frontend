"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getEcho } from "@/lib/echo";
import { chatKeys } from "../types/chat-keys";
import type { Conversation } from "../types";

type UpdatedPayload = { id?: number; photo_url?: string | null };

/** Pone la foto nueva del grupo cuando otra persona la cambia. */
export function useConversationUpdatedSocket(convId: number | null) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!convId || typeof window === "undefined") return;
    const echo = getEcho();
    if (!echo) return;

    const channel = echo.private(`chat.conversation.${convId}`);
    const onUpdated = (payload: UpdatedPayload) => {
      if (payload?.id !== convId) return;
      queryClient.setQueryData<Conversation[]>(chatKeys.conversations(), (old) =>
        old?.map((c) => (c.id === convId ? { ...c, photo_url: payload.photo_url ?? null } : c)),
      );
    };

    channel.listen(".conversation.updated", onUpdated);
    return () => {
      channel.stopListening(".conversation.updated", onUpdated);
    };
  }, [convId, queryClient]);
}
