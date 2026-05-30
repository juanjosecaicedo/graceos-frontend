import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { IncomeCategoriesCollection, Filters } from "../types";
import { IncomeCategoriesApi } from "../api-client/income-categories";

export const useIncomeCategories = (
  filters: Filters,
  options?: Omit<UseQueryOptions<IncomeCategoriesCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["income-categories", "index", filters],
    queryFn: () => IncomeCategoriesApi.index(filters),
    meta: {
      tags: ["income-categories"],
      errorMessage: "Error al obtener las categorías de ingresos",
    },
    ...options,
  });
};
