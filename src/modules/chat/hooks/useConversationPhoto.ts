"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { chatExtrasApi } from "../api/chatExtrasApi";
import { chatKeys } from "../types/chat-keys";
import type { Conversation } from "../types";

/** Pone o quita la foto del grupo, para quien lo administra. */
export function useConversationPhoto(conversationId: number) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (photo: File | null) =>
      photo ? chatExtrasApi.setPhoto(conversationId, photo) : chatExtrasApi.removePhoto(conversationId),
    onSuccess: (updated, photo) => {
      queryClient.setQueryData<Conversation[]>(chatKeys.conversations(), (old) =>
        old?.map((c) => (c.id === conversationId ? { ...c, photo_url: updated.photo_url ?? null } : c)),
      );
      toast.success(t(photo ? "chat.photo.updated" : "chat.photo.removed"));
    },
    onError: (err: Error) => toast.error(err.message || t("chat.photo.failed")),
  });
}
