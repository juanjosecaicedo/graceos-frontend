import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import type { ApiError } from "@/types/Api";
import { MemberProfileApi } from "../api-client/member-profile";
import type { LinkFamilyData } from "../types/profile";

export function useLinkMemberFamily(memberId: string) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<{ message?: string }, ApiError, LinkFamilyData>({
    mutationFn: (data) => MemberProfileApi.linkFamily(memberId, data),
    onError: (error) => toast.error(t("members.profile.family.error"), { description: error.message }),
    // Every relative's profile shows the family, not only this one.
    onSuccess: (res) => {
      toast.success(res.message || t("members.profile.family.success"));
      return queryClient.invalidateQueries({ queryKey: ["members"] });
    },
  });
}
