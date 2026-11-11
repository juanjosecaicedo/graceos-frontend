import { BaseApi } from "@/lib/api/baseApi";
import type { DailyVerseGlobalStats, DailyVerseSingleStats } from "../types";

class DailyVerseStatsApi extends BaseApi {
  constructor() {
    super("/api/daily-verses");
  }

  async getGlobalStats(params: { from_date?: string; to_date?: string } = {}): Promise<{
    data: DailyVerseGlobalStats;
  }> {
    const qs = this.createQueryStringFromFilters(params);
    return this.request(`/stats${qs ? `?${qs}` : ""}`, { method: "GET" });
  }

  async getVerseStats(dailyVerseId: string | number): Promise<{ data: DailyVerseSingleStats }> {
    return this.request(`/${dailyVerseId}/stats`, { method: "GET" });
  }
}

export const dailyVerseStatsApi = new DailyVerseStatsApi();

