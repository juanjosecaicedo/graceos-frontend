import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ChurchesFromField } from "../types"
import { ApiError } from "next/dist/server/api-utils"
import { ChurchApi } from "../api-client/church"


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