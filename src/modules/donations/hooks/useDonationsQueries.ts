import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { DonationsCollection, Filters } from "@/modules/donations/types/donations";
import { DonationsApi } from "@/modules/donations/api-client/donations";

export const useDonations = (
  filters: Filters,
  options?: Omit<UseQueryOptions<DonationsCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["donations", "index", filters],
    queryFn: () => DonationsApi.index(filters),
    meta: {
      tags: ["donations"],
      errorMessage: "Error al obtener las donaciones",
    },
    ...options,
  });
};
