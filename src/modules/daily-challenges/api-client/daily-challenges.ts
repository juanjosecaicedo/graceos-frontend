import { CrudApi } from "@/lib/api/CrudApi";
import {
  CalendarFilters,
  ChallengeAiGeneration,
  ChallengeAiInput,
  CalendarResponse,
  CreateDailyChallengeData,
  DailyChallengeFilters,
  DailyChallengeResource,
  DailyChallengeStats,
  DailyChallengeSummary,
  DailyChallengesCollection,
  LeaderboardFilters,
  LeaderboardPeriod,
  LeaderboardResponse,
  UpdateDailyChallengeData,
} from "../types";

class DailyChallengesApi extends CrudApi<
  { data: DailyChallengeResource },
  DailyChallengesCollection,
  DailyChallengeFilters,
  CreateDailyChallengeData,
  UpdateDailyChallengeData
> {
  constructor() {
    super("/api", "/daily-challenges");
  }

  async calendar(filters: CalendarFilters): Promise<CalendarResponse> {
    const query = this.createQueryStringFromFilters(filters);
    return this.request(`/daily-challenges/calendar?${query}`, { method: "GET" });
  }

  async leaderboard(filters: LeaderboardFilters): Promise<LeaderboardResponse> {
    const { period, ...rest } = filters;
    const query = `period=${period}&${this.createQueryStringFromFilters(rest)}`;
    return this.request(`/daily-challenges/leaderboard?${query}`, { method: "GET" });
  }

  async summary(churchId?: number | string, period: LeaderboardPeriod = "month"): Promise<{ data: DailyChallengeSummary }> {
    // Not createQueryStringFromFilters: it drops "all", which is a valid period here.
    const query = new URLSearchParams({ period, ...(churchId ? { church_id: String(churchId) } : {}) }).toString();
    return this.request(`/daily-challenges/summary?${query}`, { method: "GET" });
  }

  async stats(id: string | number): Promise<{ data: DailyChallengeStats }> {
    return this.request(`/daily-challenges/${id}/stats`, { method: "GET" });
  }

  /** Starts an AI generation of question proposals; poll it with aiApi.getGeneration. */
  async generateWithAi(data: ChallengeAiInput): Promise<{ data: ChallengeAiGeneration }> {
    return this.request("/daily-challenges/ai-generations", { method: "POST", body: JSON.stringify(data) });
  }
}

export const dailyChallengesApi = new DailyChallengesApi();
