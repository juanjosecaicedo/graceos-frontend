import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { volunteerOpportunitiesApi } from "@/modules/volunteer-opportunities/api-client/volunteer-opportunities"
import { volunteerOpportunityKeys } from "@/modules/volunteer-opportunities/types/volunteer-opportunity-keys"
import {
  VolunteerOpportunitiesCollection,
  VolunteerOpportunityFilters,
  VolunteerOpportunityResponse,
  VolunteerOpportunitySettings,
} from "@/modules/volunteer-opportunities/types"

export const useVolunteerOpportunities = (
  filters: VolunteerOpportunityFilters,
  options?: Omit<UseQueryOptions<VolunteerOpportunitiesCollection, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: volunteerOpportunityKeys.list(filters),
    queryFn: () => volunteerOpportunitiesApi.index(filters),
    meta: {
      tags: ['volunteer-opportunities', 'lists'],
      errorMessage: 'Error al cargar las oportunidades de voluntariado',
    },
    staleTime: 0,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    ...options,
  })
}

export const useVolunteerOpportunity = (
  id: string | number,
  options?: Omit<UseQueryOptions<VolunteerOpportunityResponse, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: volunteerOpportunityKeys.detail(id),
    queryFn: () => volunteerOpportunitiesApi.get(id),
    enabled: !!id,
    meta: {
      tags: ['volunteer-opportunities'],
      errorMessage: 'Error al cargar la oportunidad de voluntariado',
    },
    ...options,
  })
}

export const useVolunteerOpportunitySettings = (
  options?: Omit<UseQueryOptions<VolunteerOpportunitySettings, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: volunteerOpportunityKeys.settings(),
    queryFn: () => volunteerOpportunitiesApi.getSettings(),
    meta: {
      tags: ['volunteer-opportunities', 'settings'],
      errorMessage: 'Error al cargar la configuración de voluntariado',
    },
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}
