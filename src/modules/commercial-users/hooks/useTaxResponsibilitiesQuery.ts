import {useQuery, UseQueryOptions} from "@tanstack/react-query";
import {ApiError} from "@/types/Api";
import {Root, Filters} from "@/modules/commercial-users/types/tax-responsibilities";
import {
  taxResponsibilitiesApi
} from "@/modules/commercial-users/api-client/tex-responsibilities";

export const useTaxResponsibilitiesQuery = (
    filters: Filters,
    options ?: Omit<UseQueryOptions<Root, ApiError>, 'queryKey'>
  ) => {
    return useQuery({
      queryKey: ['commercial-users', 'tax-responsibilities', filters],
      queryFn: () => taxResponsibilitiesApi.index(filters),
      meta: {
        tags: ['commercial-users', 'tax-responsibilities'],
        errorMessage: 'Error al obtener las responsabilidades fiscales'
      },
      ...options
    })
  }
;