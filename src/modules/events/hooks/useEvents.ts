import { EventFilters, EventsCollection, RootStatistics } from "@/modules/events/types";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { eventKeys } from "@/modules/events/types/event-keys";
import {
  eventsApi,
  RecipientsResponse,
  DistrictAttributes,
  RecipientMemberAttributes,
  RecipientChurchAttributes,
  RecipientTeamAttributes,
} from "@/modules/events/api-client/events";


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

export const useEventDistricts = (
  options?: Omit<UseQueryOptions<RecipientsResponse<DistrictAttributes>, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['recipients', 'districts'],
    queryFn: () => eventsApi.getDistricts(),
    meta: { errorMessage: 'Error al cargar los distritos' },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventDistrictCoordinators = (
  options?: Omit<UseQueryOptions<RecipientsResponse<RecipientMemberAttributes>, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['recipients', 'district-coordinators'],
    queryFn: () => eventsApi.getDistrictCoordinators(),
    meta: { errorMessage: 'Error al cargar los coordinadores de distrito' },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventMembers = (
  options?: Omit<UseQueryOptions<RecipientsResponse<RecipientMemberAttributes>, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['recipients', 'members'],
    queryFn: () => eventsApi.getMembers(),
    meta: { errorMessage: 'Error al cargar los miembros' },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventChurches = (
  options?: Omit<UseQueryOptions<RecipientsResponse<RecipientChurchAttributes>, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['recipients', 'churches'],
    queryFn: () => eventsApi.getChurches(),
    meta: { errorMessage: 'Error al cargar las iglesias' },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventTeams = (
  options?: Omit<UseQueryOptions<RecipientsResponse<RecipientTeamAttributes>, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['recipients', 'teams'],
    queryFn: () => eventsApi.getTeams(),
    meta: { errorMessage: 'Error al cargar los equipos' },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventTeamLeaders = (
  options?: Omit<UseQueryOptions<RecipientsResponse<RecipientMemberAttributes>, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['recipients', 'team-leaders'],
    queryFn: () => eventsApi.getTeamLeaders(),
    meta: { errorMessage: 'Error al cargar los líderes de equipo' },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventChurchLeaders = (
  options?: Omit<UseQueryOptions<RecipientsResponse<RecipientMemberAttributes>, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['recipients', 'church-leaders'],
    queryFn: () => eventsApi.getChurchLeaders(),
    meta: { errorMessage: 'Error al cargar los líderes de iglesia' },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export const useEventShepherds = (
  options?: Omit<UseQueryOptions<RecipientsResponse<RecipientMemberAttributes>, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['recipients', 'shepherds'],
    queryFn: () => eventsApi.getShepherds(),
    meta: { errorMessage: 'Error al cargar los pastores' },
    staleTime: 5 * 60 * 1000,
    ...options
  })
}
