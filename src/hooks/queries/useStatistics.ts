import {useQuery, UseQueryOptions} from '@tanstack/react-query'
import {statisticsKeys} from "@/lib/cache/statistics-keys";
import {statisticsApi} from "@/lib/api/statistics";
import {Root} from "@/types/statistics";
import {AuditLogsCollection} from "@/modules/audit-logs/types";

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