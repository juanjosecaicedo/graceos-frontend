"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getConversation } from "../api/chatSubjectApi";
import { chatKeys } from "../types/chat-keys";
import { useConversations } from "./useConversations";
import type { Conversation } from "../types";

/** Conversación abierta: la elegida en la lista o la del parámetro `conversation`. */
export function useSelectedConversation() {
  const rawParam = useSearchParams().get("conversation");
  const requestedId = rawParam && /^\d+$/.test(rawParam) ? Number(rawParam) : null;

  const [selectedId, setSelectedId] = useState<number | null>(requestedId);
  const [pickedConv, setPickedConv] = useState<Conversation | null>(null);
  const [prevParamId, setPrevParamId] = useState<number | null>(requestedId);

  if (requestedId !== prevParamId) {
    setPrevParamId(requestedId);
    if (requestedId) {
      setSelectedId(requestedId);
      setPickedConv(null);
    }
  }

  const { conversations, isLoading, createConversation } = useConversations();

  const listedConv = selectedId ? (conversations.find((c) => c.id === selectedId) ?? null) : null;
  const { data: fetchedConv } = useQuery({
    queryKey: chatKeys.conversation(selectedId ?? 0),
    queryFn: () => getConversation(selectedId!),
    enabled: Boolean(selectedId) && !listedConv && pickedConv?.id !== selectedId,
    retry: false,
  });

  const activeConversation =
    listedConv ??
    (pickedConv?.id === selectedId ? pickedConv : null) ??
    (fetchedConv?.id === selectedId ? fetchedConv : null);

  const selectConversation = (conversation: Conversation | null) => {
    setSelectedId(conversation?.id ?? null);
    setPickedConv(conversation);
  };

  return { conversations, isLoading, createConversation, activeConversation, selectConversation };
}
