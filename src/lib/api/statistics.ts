import { BaseApi } from "@/lib/api/baseApi";
import { Root } from "@/types/statistics"
import { AuditLogsCollection } from "@/modules/audit-logs/types";

class Statistics extends BaseApi {

  async getAllStatistics(params?: { churchIds?: string, year?: string, startDate?: string, endDate?: string }) {
    const filters: Record<string, string> = {};
    if (params?.churchIds) filters.churchIds = params.churchIds;
    if (params?.year) filters.year = params.year;
    if (params?.startDate) filters.startDate = params.startDate;
    if (params?.endDate) filters.endDate = params.endDate;

    const queryString = this.createQueryStringFromFilters(filters)

    return this.request<Root>(`/statistics?${queryString}`, { method: 'GET' })
  }

  async getRecentActivities() {
    return this.request<AuditLogsCollection>('/audit-logs?per_page=5&fields[users]=name,email')
  }
}

export const statisticsApi = new Statistics('/api')