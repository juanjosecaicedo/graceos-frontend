import {BaseApi} from "@/lib/api/baseApi";
import {Root} from "@/types/statistics"
import {Root as RootAuditLogs} from "@/types/auditLgs";

class Statistics extends BaseApi {

  async getAllStatistics() {
    return this.request<Root>(`/statistics/`, {method: 'GET'})
  }

  async getRecentActivities() {
    return this.request<RootAuditLogs>('/audit-logs?perPage=5')
  }
}

export const statisticsApi = new Statistics('/api')