import { BaseApi } from "@/lib/api/baseApi"
import type { DashboardAlerts, UserChurches } from "../types/scope"

class DashboardApi extends BaseApi {
  getUserChurches() {
    return this.request<UserChurches>("/me/churches", { method: "GET" })
  }

  getAlerts(churchId?: number) {
    const query = churchId ? `?churchIds=${churchId}` : ""
    return this.request<{ data: DashboardAlerts }>(`/statistics/alerts${query}`, { method: "GET" })
  }
}

export const dashboardApi = new DashboardApi("/api")
