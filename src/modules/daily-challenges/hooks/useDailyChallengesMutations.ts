import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { dailyChallengesApi } from "../api-client/daily-challenges";
import {
  CreateDailyChallengeData,
  DailyChallengeResource,
  DailyChallengesCollection,
  UpdateDailyChallengeData,
  dailyChallengeKeys,
} from "../types";

type ListSnapshot = [readonly unknown[], DailyChallengesCollection | undefined][];

export const useDailyChallengesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const toastOpts = { position: "top-right" as const };

  const invalidate = (id?: string | number) => {
    if (id !== undefined) queryClient.invalidateQueries({ queryKey: dailyChallengeKeys.detail(id) });
    queryClient.invalidateQueries({ queryKey: dailyChallengeKeys.all });
  };

  const create = useMutation<{ data: DailyChallengeResource }, ApiError, CreateDailyChallengeData>({
    mutationFn: (data) => dailyChallengesApi.create(data),
    onError: (e) => toast.error(t("daily_challenges.messages.create_error"), { ...toastOpts, description: e.message }),
    onSuccess: () => { toast.success(t("daily_challenges.messages.create_success"), toastOpts); invalidate(); },
  });

  const update = useMutation<{ data: DailyChallengeResource }, ApiError, { id: string | number } & UpdateDailyChallengeData>({
    mutationFn: ({ id, ...data }) => dailyChallengesApi.update(id, data),
    onError: (e) => toast.error(t("daily_challenges.messages.update_error"), { ...toastOpts, description: e.message }),
    onSuccess: (_d, vars) => { toast.success(t("daily_challenges.messages.update_success"), toastOpts); invalidate(vars.id); },
  });

  const destroy = useMutation<void, ApiError, string | number, { previous: ListSnapshot }>({
    mutationFn: (id) => dailyChallengesApi.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: dailyChallengeKeys.lists() });
      const previous = queryClient.getQueriesData<DailyChallengesCollection>({ queryKey: dailyChallengeKeys.lists() });
      queryClient.setQueriesData<DailyChallengesCollection>({ queryKey: dailyChallengeKeys.lists() }, (old) =>
        old ? { ...old, data: old.data.filter((item) => item.id !== String(id)) } : old,
      );
      return { previous };
    },
    onError: (e, _id, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error(t("daily_challenges.messages.delete_error"), { ...toastOpts, description: e.message });
    },
    onSuccess: () => { toast.success(t("daily_challenges.messages.delete_success"), toastOpts); invalidate(); },
  });

  return {
    create, update, destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
