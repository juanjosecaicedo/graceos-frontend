import { BaseApi } from "@/lib/api/baseApi";
import { AreaChartData, AreaChartsCollection, Root } from "@/types/statistics";
import { AuditLogsCollection } from "@/modules/audit-logs/types";

export interface AreaChartQueryParams {
  churchIds?: string;
  startDate?: string;
  endDate?: string;
  groupBy?: "day" | "week" | "month" | "year";
  chart?: string;
}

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

  async getAreaCharts(params?: AreaChartQueryParams) {
    const filters: Record<string, string> = {};
    if (params?.churchIds && params.churchIds !== "all") filters.churchIds = params.churchIds;
    if (params?.startDate) filters.startDate = params.startDate;
    if (params?.endDate) filters.endDate = params.endDate;
    if (params?.groupBy) filters.groupBy = params.groupBy;
    if (params?.chart) filters.chart = params.chart;

    const queryString = this.createQueryStringFromFilters(filters);
    return this.request<{ data: AreaChartsCollection }>(`/statistics/area-charts?${queryString}`, { method: 'GET' });
  }

  async getAreaChart(chartKey: string, params?: AreaChartQueryParams) {
    const filters: Record<string, string> = {};
    if (params?.churchIds && params.churchIds !== "all") filters.churchIds = params.churchIds;
    if (params?.startDate) filters.startDate = params.startDate;
    if (params?.endDate) filters.endDate = params.endDate;
    if (params?.groupBy) filters.groupBy = params.groupBy;

    const queryString = this.createQueryStringFromFilters(filters);
    return this.request<{ data: AreaChartData }>(`/statistics/area-charts/${chartKey}?${queryString}`, { method: 'GET' });
  }

  async getRecentActivities() {
    return this.request<AuditLogsCollection>('/audit-logs?per_page=5&fields[users]=name,email')
  }
}

export const statisticsApi = new Statistics('/api')