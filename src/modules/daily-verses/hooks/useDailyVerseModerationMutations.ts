import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { dailyVerseModerationApi } from "../api-client/moderation";
import { dailyVerseKeys } from "../types/daily-verse-keys";

interface ModerationPayload {
  dailyVerseId: string | number;
  reason?: string;
}

export function useDailyVerseModerationMutations(assignmentId?: string | number) {
  const queryClient = useQueryClient();

  const invalidate = (dailyVerseId: string | number) => {
    queryClient.invalidateQueries({ queryKey: dailyVerseKeys.assignments() });
    if (assignmentId !== undefined) {
      queryClient.invalidateQueries({ queryKey: dailyVerseKeys.assignmentDetail(assignmentId) });
    }
    queryClient.invalidateQueries({ queryKey: dailyVerseKeys.verseStats(dailyVerseId) });
    queryClient.invalidateQueries({ queryKey: ["daily-verses", "stats"] });
  };

  const onError = (error: Error) => {
    toast.error(error.message, { position: "top-right" });
  };

  const deleteVerse = useMutation({
    mutationFn: ({ dailyVerseId, reason }: ModerationPayload) =>
      dailyVerseModerationApi.deleteVerse(dailyVerseId, reason),
    onSuccess: (res, vars) => {
      invalidate(vars.dailyVerseId);
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError,
  });

  const removeVideo = useMutation({
    mutationFn: ({ dailyVerseId, reason }: ModerationPayload) =>
      dailyVerseModerationApi.removeVideo(dailyVerseId, reason),
    onSuccess: (res, vars) => {
      invalidate(vars.dailyVerseId);
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError,
  });

  return { deleteVerse, removeVideo };
}
