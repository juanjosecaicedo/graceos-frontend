"use client";

import { useQuery } from "@tanstack/react-query";
import { getChannelPeople } from "../api/chatSubjectApi";
import { chatKeys } from "../types/chat-keys";

export function useChannelPeople(conversationId: number) {
  return useQuery({
    queryKey: chatKeys.people(conversationId),
    queryFn: () => getChannelPeople(conversationId),
    staleTime: 1000 * 30,
  });
}
