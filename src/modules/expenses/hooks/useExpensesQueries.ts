import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { ExpensesCollection, Filters } from "@/modules/expenses/types/expenses";
import { ExpensesApi } from "@/modules/expenses/api-client/expenses";
import { Root as StatsRoot } from "@/modules/expenses/types/stats";

export const useExpenses = (
  filters: Filters,
  options?: Omit<UseQueryOptions<ExpensesCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["expenses", "index", filters],
    queryFn: () => ExpensesApi.index(filters),
    meta: {
      tags: ["expenses"],
      errorMessage: "Error al obtener los gastos",
    },
    ...options,
  });
};

export const useNotInvoicedExpenses = (
  filters: { search?: string; page?: number; per_page?: number; church_id?: number } = {},
  options?: Omit<UseQueryOptions<ExpensesCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["expenses", "not-invoiced", filters],
    queryFn: () => ExpensesApi.getNotInvoiced(filters),
    ...options,
  })
}

export const useExpensesStats = (
  { churchId, year }: { churchId?: number; year?: number },
  options?: Omit<UseQueryOptions<StatsRoot, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["expenses", "stats", churchId, year],
    queryFn: () => ExpensesApi.getStats({ churchId, year }),
    meta: {
      tags: ["expenses"],
      errorMessage: "Error al obtener las estadísticas",
    },
    ...options,
  });
};
