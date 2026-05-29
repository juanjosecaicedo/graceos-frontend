import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ChurchesCollection, ChurchesFromField, ChurchMetasResponse, Filters } from "../types"
import { ApiError } from "@/types/Api"
import { ChurchApi } from "../api-client/church"

export const useChurches = (
  filters: Filters,
  options?: Omit<UseQueryOptions<ChurchesCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['churches', 'index', filters],
    queryFn: () => ChurchApi.index(filters),
    meta: {
      tags: ['churches'],
      errorMessage: 'Error al obtener las iglesias'
    },
    ...options
  })
}

export const useChurchMetas = (
  churchId?: number | string,
  options?: Omit<UseQueryOptions<ChurchMetasResponse, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['churches', churchId, 'meta'],
    queryFn: () => ChurchApi.getMetas(churchId!),
    enabled: !!churchId,
    ...options
  })
}

export const useChurchesFromField = (
  options?: Omit<UseQueryOptions<ChurchesFromField, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['churches', 'from-field'],
    queryFn: () => ChurchApi.getChurchesFromField(),
    meta: {
      tags: ['churches', 'from-field'],
      errorMessage: 'Error al obtener las iglesias'
    },
    ...options
  })
}

export const usePublicChurches = (
  options?: Omit<UseQueryOptions<ChurchesFromField, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['public-churches'],
    queryFn: () => ChurchApi.getPublicChurches(),
    meta: {
      tags: ['public-churches'],
      errorMessage: 'Error al obtener las iglesias'
    },
    ...options
  })
}
