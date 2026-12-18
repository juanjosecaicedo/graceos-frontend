"use client";

import { useEffect, useState } from "react";
import { useMessageScroller, useMessageScrollerScrollable } from "@/components/ui/message-scroller";
import { isMessageMine } from "../utils/message-quote";
import type { ChatMessage } from "../types";

/**
 * Al final de la conversación, el scroll sigue los mensajes nuevos. Más arriba
 * no se mueve: cuenta los que van llegando y marca dónde empiezan.
 */
export function useNewMessages(messages: ChatMessage[], currentUserId: number) {
  const { scrollToEnd } = useMessageScroller();
  const { end: isAwayFromEnd } = useMessageScrollerScrollable();
  const last = messages[messages.length - 1];
  const lastId = last?.id ?? 0;
  const isLastMine = last ? isMessageMine(last, currentUserId) : false;

  const [seenId, setSeenId] = useState(lastId);
  const [dividerId, setDividerId] = useState<number | null>(null);

  const unseen = messages.filter((m) => m.id > seenId && !isMessageMine(m, currentUserId));

  if (!isAwayFromEnd && seenId !== lastId) setSeenId(lastId);
  if (isLastMine && dividerId !== null) setDividerId(null);
  if (isAwayFromEnd && !isLastMine && unseen.length > 0 && (dividerId === null || dividerId <= seenId)) {
    setDividerId(unseen[0].id);
  }

  useEffect(() => {
    if (isLastMine) scrollToEnd();
  }, [lastId, isLastMine, scrollToEnd]);

  return { newCount: isAwayFromEnd ? unseen.length : 0, dividerId };
}
