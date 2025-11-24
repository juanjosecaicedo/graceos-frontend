import { servicesApi } from "@/modules/services/api-client/services"
import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { Root, Filters } from "../types"
import { ApiError } from "next/dist/server/api-utils"

export const useServices = (
  filters: Filters,
  options?: Omit<UseQueryOptions<Root, ApiError>, 'queryKey'>
) => {
  return useQuery(
    {
      queryKey: ['services', 'index', filters],
      queryFn: () => servicesApi.index(filters),
      meta: {
        tags: ['services'],
        errorMessage: 'Error al obtener los servicios'
      },
      ...options
    }
  )
}