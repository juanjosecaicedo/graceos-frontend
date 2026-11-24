import { useQuery } from "@tanstack/react-query";
import { dailyVerseCommentsApi } from "../api-client/comments";
import { dailyVerseKeys } from "../types/daily-verse-keys";
import type { DailyVerseCommentFilters } from "../types";

export function useDailyVerseComments(
  dailyVerseId: string | number | undefined,
  filters: DailyVerseCommentFilters = {},
) {
  return useQuery({
    queryKey: dailyVerseKeys.commentList(dailyVerseId ?? "", filters),
    queryFn: () => dailyVerseCommentsApi.list(dailyVerseId!, filters),
    enabled: Boolean(dailyVerseId),
  });
}
