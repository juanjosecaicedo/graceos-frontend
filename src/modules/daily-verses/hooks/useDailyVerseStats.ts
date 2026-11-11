import { useQuery } from "@tanstack/react-query";
import { dailyVerseStatsApi } from "../api-client/stats";
import { dailyVerseKeys } from "../types/daily-verse-keys";

export function useGlobalDailyVerseStats(params: {
  from_date?: string;
  to_date?: string;
} = {}) {
  return useQuery({
    queryKey: dailyVerseKeys.globalStats(params),
    queryFn: () => dailyVerseStatsApi.getGlobalStats(params),
  });
}

export function useSingleDailyVerseStats(
  dailyVerseId: string | number | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: dailyVerseKeys.verseStats(dailyVerseId ?? ""),
    queryFn: () => dailyVerseStatsApi.getVerseStats(dailyVerseId!),
    enabled: Boolean(dailyVerseId) && enabled,
  });
}

