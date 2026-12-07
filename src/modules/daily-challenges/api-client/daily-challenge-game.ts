import { BaseApi } from "@/lib/api/baseApi";
import {
  BadgeKey,
  BadgesResponse,
  ChallengeMission,
  LeaguesResponse,
  MissionsResponse,
  UpdateMissionData,
} from "../types";

/** Missions, leagues and badges of the daily challenge (admin side). */
class DailyChallengeGameApi extends BaseApi {
  constructor() {
    super("/api");
  }

  async missions(): Promise<MissionsResponse> {
    return this.request("/daily-challenges/missions", { method: "GET" });
  }

  async updateMission(id: number, data: UpdateMissionData): Promise<{ data: ChallengeMission }> {
    return this.request(`/daily-challenges/missions/${id}`, { method: "PATCH", body: JSON.stringify(data) });
  }

  async leagues(week?: string): Promise<LeaguesResponse> {
    const query = week ? `?${new URLSearchParams({ week }).toString()}` : "";
    return this.request(`/daily-challenges/leagues${query}`, { method: "GET" });
  }

  async badges(): Promise<BadgesResponse> {
    return this.request("/daily-challenges/badges", { method: "GET" });
  }

  async updateBadge(badge: BadgeKey, enabled: boolean): Promise<{ data: { badge: BadgeKey; enabled: boolean } }> {
    return this.request(`/daily-challenges/badges/${badge}`, { method: "PATCH", body: JSON.stringify({ enabled }) });
  }
}

export const dailyChallengeGameApi = new DailyChallengeGameApi();
