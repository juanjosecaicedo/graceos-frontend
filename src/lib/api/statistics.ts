import {BaseApi} from "@/lib/api/baseApi";
import {Root} from "@/types/statistics"
import {AuditLogsCollection} from "@/types/auditLgs";

class Statistics extends BaseApi {

  async getAllStatistics(params?: { churchIds?: string, year?: string, startDate?: string, endDate?: string }) {
    const searchParams = new URLSearchParams();
    if (params?.churchIds) searchParams.append('churchIds', params.churchIds);
    if (params?.year) searchParams.append('year', params.year);
    if (params?.startDate) searchParams.append('startDate', params.startDate);
    if (params?.endDate) searchParams.append('endDate', params.endDate);

    return this.request<Root>(`/statistics?${searchParams.toString()}`, {method: 'GET'})
  }

  async getRecentActivities() {
    return this.request<AuditLogsCollection>('/audit-logs?per_page=5&fields[users]=name,email')
  }
}

export const statisticsApi = new Statistics('/api')