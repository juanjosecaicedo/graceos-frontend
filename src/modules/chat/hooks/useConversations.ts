"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { chatApi } from "../api/chatApi";
import { chatKeys } from "../types/chat-keys";
import { useChatGlobalListener } from "./useChatGlobalListener";

export interface UseConversationsOptions {
  activeConversationId?: number | null;
  enableListener?: boolean;
}

export function useConversations(optionsOrActiveId?: number | null | UseConversationsOptions) {
  const options: UseConversationsOptions =
    typeof optionsOrActiveId === "number" || optionsOrActiveId === null || optionsOrActiveId === undefined
      ? { activeConversationId: optionsOrActiveId, enableListener: true }
      : { enableListener: true, ...optionsOrActiveId };

  const { activeConversationId, enableListener = true } = options;
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const {
    data: conversations = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: chatKeys.conversations(),
    queryFn: () => chatApi.getConversations(),
    staleTime: 1000 * 30,
  });

  const createMutation = useMutation({
    mutationFn: (targetUserId: number) => chatApi.createConversation(targetUserId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
      return data.conversation;
    },
    onError: (err: Error) => {
      toast.error(err.message || t("chat.errors.start_conversation_failed"));
    },
  });

  useChatGlobalListener(activeConversationId, enableListener);

  const totalUnreadCount = conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0);

  return {
    conversations,
    isLoading,
    isError,
    refetch,
    totalUnreadCount,
    createConversation: createMutation.mutateAsync,
    isCreatingConversation: createMutation.isPending,
  };
}

export function useChatUnreadCount() {
  const { totalUnreadCount } = useConversations({ enableListener: false });
  return totalUnreadCount;
}
