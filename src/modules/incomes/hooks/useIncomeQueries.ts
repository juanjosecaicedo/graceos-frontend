import {useQuery, UseQueryOptions} from "@tanstack/react-query";
import {ApiError} from "@/types/Api";
import {IncomesRoot, Filters} from "@/modules/incomes/types/incomes"
import {IncomesApi} from "@/modules/incomes/api-client/incomes"

export const useIncomes = (
  filters: Filters,
  options ?: Omit<UseQueryOptions<IncomesRoot, ApiError>, 'queryKey'>
) => {
  return useQuery(
    {
      queryKey: ['incomes', 'index', filters],
      queryFn: () => IncomesApi.index(filters),
      meta: {
        tags: ['incomes'],
        errorMessage: 'Error al obtener las ingresos'
      },
      ...options
    }
  )
}