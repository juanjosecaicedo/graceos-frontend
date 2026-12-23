"use client";

import { useQuery } from "@tanstack/react-query";
import { chatExtrasApi } from "../api/chatExtrasApi";
import { chatKeys } from "../types/chat-keys";

/** Los paquetes de stickers de la iglesia; se piden al abrir el selector. */
export function useChatStickers(enabled: boolean) {
  return useQuery({
    queryKey: chatKeys.stickers(),
    queryFn: chatExtrasApi.getStickers,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
