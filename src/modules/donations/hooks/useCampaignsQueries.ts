import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { CampaignsCollection, CampaignFilters, DonationCategoriesCollection } from "@/modules/donations/types/campaigns";
import { CampaignsApi, DonationCategoriesApi } from "@/modules/donations/api-client/campaigns";

export const useCampaigns = (
  filters: CampaignFilters,
  options?: Omit<UseQueryOptions<CampaignsCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["campaigns", "index", filters],
    queryFn: () => CampaignsApi.index(filters),
    meta: {
      tags: ["campaigns"],
      errorMessage: "Error al obtener las campañas",
    },
    ...options,
  });
};

export const useDonationCategories = (
  filters: { perPage?: number; search?: string } = {},
  options?: Omit<UseQueryOptions<DonationCategoriesCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["donation-categories", "index", filters],
    queryFn: () => DonationCategoriesApi.index(filters),
    meta: {
      tags: ["donation-categories"],
      errorMessage: "Error al obtener las categorías de donación",
    },
    ...options,
  });
};
