import {EventFilters, Root, RootStatistics} from "@/types/events";
import {useQuery, UseQueryOptions} from "@tanstack/react-query";
import {ApiError} from "@/types/Api";
import {eventKeys} from "@/lib/cache/event-keys";
import {eventsApi} from "@/lib/api/Events";


export const useEvents = (
  filters: EventFilters,
  options?: Omit<UseQueryOptions<Root, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: eventKeys.list(filters),
    queryFn: () => eventsApi.getEvents(filters),
    meta: {
      tags: ['events', 'list'],
      errorMessage: 'Error al cargar los eventos',
    },
    // Only refetch when filters (queryKey) actually change. Avoid refetch on mount/focus with same filters.
    staleTime: 0,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    ...options,
  })
}

export const useEventsStatistics = (
  options?: Omit<UseQueryOptions<RootStatistics, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: eventKeys.statistics(),
    queryFn: () => eventsApi.getStatistics(),
    meta: {
      tags: ['events', 'statistics'],
      errorMessage: 'Error al cargar las estadisticas',
    },
    ...options
  })
}