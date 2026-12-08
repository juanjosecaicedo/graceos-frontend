import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { assistantApi } from "../api-client/assistant";
import { assistantKeys } from "../types";

export function useAssistantConversations(enabled: boolean) {
  return useQuery({
    queryKey: assistantKeys.conversations(),
    queryFn: () => assistantApi.listConversations(),
    select: (res) => res.data,
    enabled,
  });
}

/** Messages of a stored conversation, to resume it in the chat. */
export function useAssistantConversation(id: string | null) {
  return useQuery({
    queryKey: assistantKeys.conversation(id ?? "none"),
    queryFn: () => assistantApi.getConversation(id as string),
    select: (res) => res.data,
    enabled: Boolean(id),
    staleTime: 0,
  });
}

export function useDeleteAssistantConversation() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => assistantApi.deleteConversation(id),
    onSuccess: () => toast.success(t("ai.assistant.history.deleted")),
    onError: (error) => toast.error(t("ai.assistant.history.delete_error"), { description: error instanceof Error ? error.message : undefined }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: assistantKeys.conversations() }),
  });
}
