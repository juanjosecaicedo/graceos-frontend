import {useQuery, UseQueryOptions} from '@tanstack/react-query'
import {statisticsKeys} from "@/lib/cache/statistics-keys";
import {statisticsApi} from "@/lib/api/statistics";

export const useStatistics = ({}, options?: Omit<UseQueryOptions<any, any, any>, 'queryKey' | 'queryFn'>) => {
  return useQuery({
    queryKey: statisticsKeys.all,
    queryFn: () => statisticsApi.getAllStatistics(),
    meta: {
      tags: ['statistics'],
      errorMessage: 'Error al cargar las estadísticas'
    },
    ...options,
  })
};

export const useRecentActivities = (options?: Omit<UseQueryOptions<any, any, any>, 'queryKey' | 'queryFn'>) => {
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