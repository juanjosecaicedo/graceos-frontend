import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { MembersApi } from "@/modules/members/api-client/members";
import { ApiError } from "@/types/Api";

export const useRegenerateMemberCard = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<{ data: unknown; message?: string }, ApiError, string | number>({
    mutationFn: (memberId) => MembersApi.regenerateCard(memberId),
    onError: (error) => {
      toast.error(t("members.messages.regenerate_card_error"), {
        description: error.message,
      });
    },
    onSuccess: (res, memberId) => {
      toast.success(res.message || t("members.messages.regenerate_card_success"));
      queryClient.invalidateQueries({ queryKey: ["members", memberId] });
    },
  });
};
