import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { DonationCategoriesCollection, Filters } from "../types";
import { DonationCategoriesApi } from "../api-client/donation-categories";

export const useDonationCategories = (
  filters: Filters,
  options?: Omit<UseQueryOptions<DonationCategoriesCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["donation-categories", "index", filters],
    queryFn: () => DonationCategoriesApi.index(filters),
    meta: {
      tags: ["donation-categories"],
      errorMessage: "Error al obtener las categorías de campañas",
    },
    ...options,
  });
};
