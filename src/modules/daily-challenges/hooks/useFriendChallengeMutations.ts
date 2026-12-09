import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { friendChallengesApi } from "../api-client/friend-challenges";
import { FriendChallengesCollection, FriendReportAction, FriendReportsCollection, dailyChallengeKeys } from "../types";

type Snapshot<T> = { previous: [readonly unknown[], T | undefined][] };

/** Approve or cancel a friend challenge, and resolve reported names. */
export const useFriendChallengeMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const k = (key: string) => t(`daily_challenges.friends.messages.${key}`);
  const refresh = () => queryClient.invalidateQueries({ queryKey: dailyChallengeKeys.friends() });
  const fail = (e: ApiError) => toast.error(k("error"), { description: e.message });
  const restore = <T,>(context?: Snapshot<T>) => context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));

  const setStage = async (id: string, stage: "lobby" | "cancelled"): Promise<Snapshot<FriendChallengesCollection>> => {
    const key = [...dailyChallengeKeys.friends(), "list"];
    await queryClient.cancelQueries({ queryKey: key });
    const previous = queryClient.getQueriesData<FriendChallengesCollection>({ queryKey: key });
    queryClient.setQueriesData<FriendChallengesCollection>({ queryKey: key }, (old) => old && {
      ...old,
      data: old.data.map((c) => (c.id === id ? { ...c, attributes: { ...c.attributes, stage } } : c)),
    });
    return { previous };
  };

  const approve = useMutation<unknown, ApiError, string, Snapshot<FriendChallengesCollection>>({
    mutationFn: (id) => friendChallengesApi.approve(id),
    onMutate: (id) => setStage(id, "lobby"),
    onError: (e, _id, context) => { restore(context); fail(e); },
    onSuccess: () => { toast.success(k("approved")); refresh(); },
  });

  const cancel = useMutation<unknown, ApiError, string, Snapshot<FriendChallengesCollection>>({
    mutationFn: (id) => friendChallengesApi.cancel(id),
    onMutate: (id) => setStage(id, "cancelled"),
    onError: (e, _id, context) => { restore(context); fail(e); },
    onSuccess: () => { toast.success(k("cancelled")); refresh(); },
  });

  const resolve = useMutation<unknown, ApiError, { id: string } & FriendReportAction, Snapshot<FriendReportsCollection>>({
    mutationFn: ({ id, ...data }) => friendChallengesApi.resolveReport(id, data as FriendReportAction),
    onMutate: async ({ id }) => {
      const key = dailyChallengeKeys.friendReports();
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueriesData<FriendReportsCollection>({ queryKey: key });
      queryClient.setQueryData<FriendReportsCollection>(key, (old) => old && { data: old.data.filter((r) => r.id !== id) });
      return { previous };
    },
    onError: (e, _v, context) => { restore(context); fail(e); },
    onSuccess: () => { toast.success(k("resolved")); refresh(); },
  });

  return { approve, cancel, resolve };
};
