import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { IncomesCollection, Filters } from "@/modules/incomes/types/incomes";
import { IncomesApi } from "@/modules/incomes/api-client/incomes";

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

export const useIncomeStats = (
  { church_id }: { church_id?: number } = {},
  options?: Omit<UseQueryOptions<IncomesCollection, ApiError>, "queryKey">
) => {
  return useIncomes(
    { page: 1, perPage: 1, ...(church_id ? { church_id } : {}) },
    options
  );
};
