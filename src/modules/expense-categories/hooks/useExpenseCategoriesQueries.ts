import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { ExpenseCategoriesCollection, Filters } from "../types";
import { ExpenseCategoriesApi } from "../api-client/expense-categories";

export const useExpenseCategories = (
  filters: Filters,
  options?: Omit<UseQueryOptions<ExpenseCategoriesCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["expense-categories", "index", filters],
    queryFn: () => ExpenseCategoriesApi.index(filters),
    meta: {
      tags: ["expense-categories"],
      errorMessage: "Error al obtener las categorías de gastos",
    },
    ...options,
  });
};
