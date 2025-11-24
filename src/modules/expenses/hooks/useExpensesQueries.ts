import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { ExpensesRoot, Filters } from "@/modules/expenses/types/expenses"
import { ExpensesApi } from "@/modules/expenses/api-client/expenses"
import { Root as StatsRoot } from "@/modules/expenses/types/stats"

export const useExpenses = (
  filters: Filters,
  options?: Omit<UseQueryOptions<ExpensesRoot, ApiError>, 'queryKey'>
) => {
  return useQuery(
    {
      queryKey: ['expenses', 'index', filters],
      queryFn: () => ExpensesApi.index(filters),
      meta: {
        tags: ['expenses'],
        errorMessage: 'Error al obtener los gastos'
      },
      ...options
    }
  )
}

export const useExpensesStats = (
  { churchId }: { churchId?: number },
  options?: Omit<UseQueryOptions<StatsRoot, ApiError>, 'queryKey'>
) => {
  return useQuery(
    {
      queryKey: ['expenses', 'stats', churchId],
      queryFn: () => ExpensesApi.getStats({ churchId }),
      meta: {
        tags: ['expenses'],
        errorMessage: 'Error al obtener las estadísticas'
      },
      ...options
    }
  )
}