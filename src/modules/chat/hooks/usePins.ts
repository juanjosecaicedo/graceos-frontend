"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { getPins, pinMessage } from "../api/chatPollsApi";
import { chatKeys } from "../types/chat-keys";
import type { PinDuration } from "../types/poll";

/** Los mensajes fijados del chat y si quien mira puede fijar. */
export function usePins(conversationId: number) {
  return useQuery({
    queryKey: chatKeys.pins(conversationId),
    queryFn: () => getPins(conversationId),
    staleTime: 60_000,
    select: (res) => res.data,
  });
}

/** Fija (con duración) o desfija (null) un mensaje. */
export function usePinMessage(conversationId: number) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ messageId, duration }: { messageId: number; duration: PinDuration | null }) =>
      pinMessage(conversationId, messageId, duration),
    onSuccess: (response, { duration }) => {
      queryClient.setQueryData(chatKeys.pins(conversationId), response);
      queryClient.invalidateQueries({ queryKey: chatKeys.messages(conversationId) });
      toast.success(t(duration ? "chat.pin.pinned" : "chat.pin.unpinned"));
    },
    onError: (err: Error) => toast.error(err.message || t("chat.pin.failed")),
  });
}
