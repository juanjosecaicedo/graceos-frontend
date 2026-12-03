import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { dailyVerseCommentsApi } from "../api-client/comments";
import { dailyVerseKeys } from "../types/daily-verse-keys";
import type { DailyVerseCommentCollection } from "../types";

type CommentsSnapshot = [readonly unknown[], DailyVerseCommentCollection | undefined][];

export function useDailyVerseCommentMutations(dailyVerseId: string | number) {
  const queryClient = useQueryClient();
  const commentsKey = dailyVerseKeys.comments(dailyVerseId);

  const patchCache = (updater: (list: DailyVerseCommentCollection) => DailyVerseCommentCollection) => {
    const snapshot: CommentsSnapshot = queryClient.getQueriesData<DailyVerseCommentCollection>({
      queryKey: commentsKey,
    });
    queryClient.setQueriesData<DailyVerseCommentCollection>({ queryKey: commentsKey }, (old) =>
      old ? updater(old) : old,
    );
    return snapshot;
  };

  const rollback = (snapshot?: CommentsSnapshot) =>
    snapshot?.forEach(([key, value]) => queryClient.setQueryData(key, value));

  const settle = () => {
    queryClient.invalidateQueries({ queryKey: commentsKey });
    queryClient.invalidateQueries({ queryKey: dailyVerseKeys.verseStats(dailyVerseId) });
  };

  const setHidden = useMutation({
    mutationFn: ({ commentId, hidden }: { commentId: string; hidden: boolean }) =>
      dailyVerseCommentsApi.setHidden(dailyVerseId, commentId, hidden),
    onMutate: async ({ commentId, hidden }) => {
      await queryClient.cancelQueries({ queryKey: commentsKey });
      return patchCache((list) => ({
        ...list,
        data: list.data.map((c) =>
          c.id === commentId ? { ...c, attributes: { ...c.attributes, is_hidden: hidden } } : c,
        ),
      }));
    },
    onError: (error: Error, _vars, snapshot) => {
      rollback(snapshot);
      toast.error(error.message, { position: "top-right" });
    },
    onSuccess: (res) => toast.success(res.message, { position: "top-right" }),
    onSettled: settle,
  });

  const remove = useMutation({
    mutationFn: (commentId: string) => dailyVerseCommentsApi.remove(dailyVerseId, commentId),
    onMutate: async (commentId) => {
      await queryClient.cancelQueries({ queryKey: commentsKey });
      return patchCache((list) => ({ ...list, data: list.data.filter((c) => c.id !== commentId) }));
    },
    onError: (error: Error, _vars, snapshot) => {
      rollback(snapshot);
      toast.error(error.message, { position: "top-right" });
    },
    onSuccess: (res) => toast.success(res.message, { position: "top-right" }),
    onSettled: settle,
  });

  return { setHidden, remove };
}
