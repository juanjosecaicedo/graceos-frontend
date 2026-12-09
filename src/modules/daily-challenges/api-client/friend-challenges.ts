import { BaseApi } from "@/lib/api/baseApi";
import { FriendChallengesCollection, FriendReportAction, FriendReportsCollection } from "../types";

/** Friend challenges created by members: list with counters, approve, cancel and reports. */
class FriendChallengesApi extends BaseApi {
  private readonly resourcePath = "/daily-challenges";

  constructor() {
    super("/api");
  }

  list(stage?: string) {
    const query = stage && stage !== "all" ? `?stage=${stage}&per_page=50` : "?per_page=50";
    return this.request<FriendChallengesCollection>(`${this.resourcePath}/friend-challenges${query}`, { method: "GET" });
  }

  approve(id: string) {
    return this.request<{ message: string }>(`${this.resourcePath}/friend-challenges/${id}/approve`, { method: "POST" });
  }

  cancel(id: string) {
    return this.request<{ message: string }>(`${this.resourcePath}/friend-challenges/${id}/cancel`, { method: "POST" });
  }

  reports() {
    return this.request<FriendReportsCollection>(`${this.resourcePath}/friend-challenge-reports`, { method: "GET" });
  }

  resolveReport(id: string, data: FriendReportAction) {
    return this.request<{ message: string }>(`${this.resourcePath}/friend-challenge-reports/${id}`, { method: "PATCH", body: JSON.stringify(data) });
  }
}

export const friendChallengesApi = new FriendChallengesApi();
