import { EventFilters, Root, RootStatistics } from "@/modules/events/types";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { eventKeys } from "@/modules/events/types/event-keys";
import { eventsApi } from "@/modules/events/api-client/events";


export const useEvents = (
  filters: EventFilters,
  options?: Omit<UseQueryOptions<Root, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: eventKeys.list(filters),
    queryFn: () => eventsApi.index(filters),
    meta: {
      tags: ['events', 'lists'],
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

// Notification Recipients Hooks
export const useEventDistricts = (
  options?: Omit<UseQueryOptions<{ data: any[] }, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['events', 'recipients', 'districts'],
    queryFn: () => eventsApi.getDistricts(),
    meta: {
      tags: ['events', 'recipients', 'districts'],
      errorMessage: 'Error al cargar los distritos',
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options
  })
}

export const useEventDistrictCoordinators = (
  options?: Omit<UseQueryOptions<{ data: any[] }, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['events', 'recipients', 'district-coordinators'],
    queryFn: () => eventsApi.getDistrictCoordinators(),
    meta: {
      tags: ['events', 'recipients', 'coordinators'],
      errorMessage: 'Error al cargar los coordinadores de distrito',
    },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventMembers = (
  options?: Omit<UseQueryOptions<{ data: any[] }, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['events', 'recipients', 'members'],
    queryFn: () => eventsApi.getMembers(),
    meta: {
      tags: ['events', 'recipients', 'members'],
      errorMessage: 'Error al cargar los miembros',
    },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventChurches = (
  options?: Omit<UseQueryOptions<{ data: any[] }, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['events', 'recipients', 'churches'],
    queryFn: () => eventsApi.getChurches(),
    meta: {
      tags: ['events', 'recipients', 'churches'],
      errorMessage: 'Error al cargar las iglesias',
    },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventTeams = (
  options?: Omit<UseQueryOptions<{ data: any[] }, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['events', 'recipients', 'teams'],
    queryFn: () => eventsApi.getTeams(),
    meta: {
      tags: ['events', 'recipients', 'teams'],
      errorMessage: 'Error al cargar los equipos',
    },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventTeamLeaders = (
  options?: Omit<UseQueryOptions<{ data: any[] }, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['events', 'recipients', 'team-leaders'],
    queryFn: () => eventsApi.getTeamLeaders(),
    meta: {
      tags: ['events', 'recipients', 'team-leaders'],
      errorMessage: 'Error al cargar los líderes de equipo',
    },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventChurchLeaders = (
  options?: Omit<UseQueryOptions<{ data: any[] }, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['events', 'recipients', 'church-leaders'],
    queryFn: () => eventsApi.getChurchLeaders(),
    meta: {
      tags: ['events', 'recipients', 'church-leaders'],
      errorMessage: 'Error al cargar los líderes de iglesia',
    },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventShepherds = (
  options?: Omit<UseQueryOptions<{ data: any[] }, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['events', 'recipients', 'shepherds'],
    queryFn: () => eventsApi.getShepherds(),
    meta: {
      tags: ['events', 'recipients', 'shepherds'],
      errorMessage: 'Error al cargar los pastores',
    },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}