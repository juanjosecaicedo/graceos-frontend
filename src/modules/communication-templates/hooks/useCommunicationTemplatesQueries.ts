import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { communicationTemplatesApi } from "../api-client/communicationTemplates"
import {
  CommunicationTemplateKeysResponse,
  CommunicationTemplatesCollection,
  EntityTypesResponse,
  EntityVariables,
  Filters,
} from "../types"
import { ApiError } from "@/types/Api"

export const useCommunicationTemplates = (
  filters: Filters,
  options?: Omit<UseQueryOptions<CommunicationTemplatesCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['communication-templates', 'list', filters],
    queryFn: () => communicationTemplatesApi.index(filters),
    meta: {
      tags: ['communication-templates'],
      errorMessage: 'Error al cargar las plantillas de comunicación',
    },
    ...options,
  })
}

export const useEntityTypes = (
  options?: Omit<UseQueryOptions<EntityTypesResponse, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['communication-templates', 'entity-types'],
    queryFn: () => communicationTemplatesApi.getEntityTypes(),
    staleTime: 1000 * 60 * 10,
    ...options,
  })
}

export const useEntityVariables = (
  entityType: string | null,
  options?: Omit<UseQueryOptions<EntityVariables, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['communication-templates', 'entity-variables', entityType],
    queryFn: () => communicationTemplatesApi.getEntityVariables(entityType!),
    enabled: !!entityType,
    staleTime: 1000 * 60 * 10,
    ...options,
  })
}

export const useCommunicationTemplateKeys = (
  options?: Omit<UseQueryOptions<CommunicationTemplateKeysResponse, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['communication-templates', 'keys'],
    queryFn: () => communicationTemplatesApi.getCommunicationTemplateKeys(),
    staleTime: 1000 * 60 * 10,
    ...options,
  })
}
