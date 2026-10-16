import { useQuery, UseQueryOptions } from '@tanstack/react-query'
import { statisticsKeys } from "@/lib/cache/statistics-keys";
import { AreaChartQueryParams, statisticsApi } from "@/lib/api/statistics";
import { AreaChartData, AreaChartsCollection, Root } from "@/types/statistics";
import { AuditLogsCollection } from "@/modules/audit-logs/types";

export interface StatisticsFilters {
  churchIds?: string;
  year?: string;
  startDate?: string;
  endDate?: string;
}

export const useStatistics = (params: StatisticsFilters, options?: Omit<UseQueryOptions<Root, Error, Root>, 'queryKey' | 'queryFn'>) => {
  return useQuery({
    queryKey: [...statisticsKeys.all, params],
    queryFn: () => statisticsApi.getAllStatistics(params),
    meta: {
      tags: ['statistics'],
      errorMessage: 'Error al cargar las estadísticas'
    },
    ...options,
  })
};

export const useAreaCharts = (
  params?: AreaChartQueryParams,
  options?: Omit<UseQueryOptions<{ data: AreaChartsCollection }, Error, { data: AreaChartsCollection }>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: statisticsKeys.areaCharts(params as Record<string, unknown>),
    queryFn: () => statisticsApi.getAreaCharts(params),
    meta: {
      tags: ['area-charts'],
      errorMessage: 'Error al cargar las gráficas de área'
    },
    ...options,
  });
};

export const useAreaChart = (
  chartKey: string,
  params?: AreaChartQueryParams,
  options?: Omit<UseQueryOptions<{ data: AreaChartData }, Error, { data: AreaChartData }>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: statisticsKeys.areaChart(chartKey, params as Record<string, unknown>),
    queryFn: () => statisticsApi.getAreaChart(chartKey, params),
    enabled: Boolean(chartKey),
    meta: {
      tags: ['area-chart', chartKey],
      errorMessage: 'Error al cargar la gráfica'
    },
    ...options,
  });
};

export const useRecentActivities = (options?: Omit<UseQueryOptions<AuditLogsCollection, Error, AuditLogsCollection>, 'queryKey' | 'queryFn'>) => {
  return useQuery({
    queryKey: statisticsKeys.recentActivities,
    queryFn: () => statisticsApi.getRecentActivities(),
    meta: {
      tags: ['recentActivities'],
      errorMessage: 'Error al cargar las actividades recientes'
    },
    ...options,
  })
}