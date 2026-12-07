import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { groupCompetitionsApi } from "../api-client/group-competitions";
import {
  GroupCompetitionResource,
  GroupCompetitionsCollection,
  SaveGroupCompetitionData,
  dailyChallengeKeys,
} from "../types";

type ListSnapshot = [readonly unknown[], GroupCompetitionsCollection | undefined][];

export const useGroupCompetitionMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: dailyChallengeKeys.competitions() });

  const create = useMutation<{ data: GroupCompetitionResource }, ApiError, SaveGroupCompetitionData>({
    mutationFn: (data) => groupCompetitionsApi.create(data),
    onError: (e) => toast.error(t("daily_challenges.competitions.messages.create_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("daily_challenges.competitions.messages.create_success")); invalidate(); },
  });

  const update = useMutation<{ data: GroupCompetitionResource }, ApiError, { id: string | number } & Partial<SaveGroupCompetitionData>>({
    mutationFn: ({ id, ...data }) => groupCompetitionsApi.update(id, data),
    onError: (e) => toast.error(t("daily_challenges.competitions.messages.update_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("daily_challenges.competitions.messages.update_success")); invalidate(); },
  });

  const destroy = useMutation<void, ApiError, string | number, { previous: ListSnapshot }>({
    mutationFn: (id) => groupCompetitionsApi.delete(id),
    onMutate: async (id) => {
      const key = [...dailyChallengeKeys.competitions(), "list"];
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueriesData<GroupCompetitionsCollection>({ queryKey: key });
      queryClient.setQueriesData<GroupCompetitionsCollection>({ queryKey: key }, (old) =>
        old ? { ...old, data: old.data.filter((item) => item.id !== String(id)) } : old,
      );
      return { previous };
    },
    onError: (e, _id, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error(t("daily_challenges.competitions.messages.delete_error"), { description: e.message });
    },
    onSuccess: () => { toast.success(t("daily_challenges.competitions.messages.delete_success")); invalidate(); },
  });

  return { create, update, destroy };
};
