import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MembersApi } from "@/modules/members/api-client/members";
import { ApiError } from "@/types/Api";
import {
  VisitorFollowUpCreateData,
  VisitorFollowUpResource,
  VisitorFollowUpUpdateData,
} from "@/modules/members/types/members";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useVisitorFollowUpsMutations = (memberId: string | number) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const invalidateFollowUps = () => {
    queryClient.invalidateQueries({ queryKey: ["visitor-follow-ups", memberId] });
    queryClient.invalidateQueries({ queryKey: ["members", "show", memberId] });
  };

  const create = useMutation<{ data: VisitorFollowUpResource }, ApiError, VisitorFollowUpCreateData>({
    mutationFn: (data) => MembersApi.createFollowUp(memberId, data),
    onSuccess: () => {
      toast.success(t("members.visitors.follow_ups.messages.create_success"), { position: "top-right" });
      invalidateFollowUps();
    },
    onError: (error) => {
      toast.error(t("members.visitors.follow_ups.messages.create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  const update = useMutation<{ data: VisitorFollowUpResource }, ApiError, VisitorFollowUpUpdateData>({
    mutationFn: ({ id, ...data }) => MembersApi.updateFollowUp(memberId, id, data),
    onSuccess: () => {
      toast.success(t("members.visitors.follow_ups.messages.update_success"), { position: "top-right" });
      invalidateFollowUps();
    },
    onError: (error) => {
      toast.error(t("members.visitors.follow_ups.messages.update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (followUpId) => MembersApi.deleteFollowUp(memberId, followUpId),
    onSuccess: () => {
      toast.success(t("members.visitors.follow_ups.messages.delete_success"), { position: "top-right" });
      invalidateFollowUps();
    },
    onError: (error) => {
      toast.error(t("members.visitors.follow_ups.messages.delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  return { create, update, destroy };
};
