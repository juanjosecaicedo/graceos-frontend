import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { IncomesCollection, Filters } from "@/modules/incomes/types/incomes";
import { IncomesApi } from "@/modules/incomes/api-client/incomes";
import { Root as StatsRoot } from "@/modules/incomes/types/stats";

export const useIncomes = (
  filters: Filters,
  options?: Omit<UseQueryOptions<IncomesCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["incomes", "index", filters],
    queryFn: () => IncomesApi.index(filters),
    meta: {
      tags: ["incomes"],
      errorMessage: "Error al obtener los ingresos",
    },
    ...options,
  });
};

export const useNotInvoicedIncomes = (
  filters: { search?: string; page?: number; per_page?: number; church_id?: number } = {},
  options?: Omit<UseQueryOptions<IncomesCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["incomes", "not-invoiced", filters],
    queryFn: () => IncomesApi.getNotInvoiced(filters),
    ...options,
  })
}

export const useIncomeStats = (
  { churchId, year }: { churchId?: number; year?: number } = {},
  options?: Omit<UseQueryOptions<StatsRoot, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["incomes", "stats", churchId, year],
    queryFn: () => IncomesApi.getStats({ churchId, year }),
    meta: {
      tags: ["incomes"],
      errorMessage: "Error al obtener las estadísticas de ingresos",
    },
    ...options,
  });
};
