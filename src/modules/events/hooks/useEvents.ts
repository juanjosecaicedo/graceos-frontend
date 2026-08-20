import { EventFilters, EventResource, EventsCollection, RootStatistics } from "@/modules/events/types";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { eventKeys } from "@/modules/events/types/event-keys";
import { eventsApi } from "@/modules/events/api-client/events";


export const useEvents = (
  filters: EventFilters,
  options?: Omit<UseQueryOptions<EventsCollection, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: eventKeys.list(filters),
    queryFn: () => eventsApi.index(filters),
    meta: {
      tags: ['events', 'lists'],
      errorMessage: 'Error al cargar los eventos',
    },
    staleTime: 0,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    ...options,
  })
}

export const useEvent = (
  id: string | number,
  options?: Omit<UseQueryOptions<EventResource, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: eventKeys.detail(id),
    queryFn: () => eventsApi.get(id),
    enabled: !!id,
    staleTime: 0,
    meta: {
      tags: ['events', 'detail'],
      errorMessage: 'Error al cargar el evento',
    },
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
