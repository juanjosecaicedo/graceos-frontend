import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { spiritualTrackingKeys } from "@/modules/spiritual-tracking/types/spiritual-tracking-keys";
import type { ApiError } from "@/types/Api";
import { MembersApi } from "../api-client/members";
import { memberProfileKeys } from "../types/member-profile-keys";
import type { MemberResource, UpdateData } from "../types/members";

type ShowData = { data: MemberResource };

/** Changes one thing of the member without leaving the profile. */
export function useUpdateMemberProfile(memberId: string, successKey: string) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const queryKey = memberProfileKeys.show(memberId);

  return useMutation<ShowData, ApiError, Omit<UpdateData, "id">, { previous?: ShowData }>({
    mutationFn: (data) => MembersApi.update(memberId, data),
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ShowData>(queryKey);
      queryClient.setQueryData<ShowData>(queryKey, (old) => old && {
        data: { ...old.data, attributes: { ...old.data.attributes, ...data } as MemberResource["attributes"] },
      });
      return { previous };
    },
    onError: (error, _data, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(t("members.messages.update_error"), { description: error.message });
    },
    onSuccess: () => toast.success(t(successKey)),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: spiritualTrackingKeys.all });
    },
  });
}
