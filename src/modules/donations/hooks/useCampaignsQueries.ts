import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { CampaignsCollection, CampaignFilters, DonationCategoriesCollection } from "@/modules/donations/types/campaigns";
import { CampaignsApi, DonationCategoriesApi } from "@/modules/donations/api-client/campaigns";
import { useTranslation } from "@/context/i18n-context";

export const useCampaigns = (
  filters: CampaignFilters,
  options?: Omit<UseQueryOptions<CampaignsCollection, ApiError>, "queryKey">
) => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: ["campaigns", "index", filters],
    queryFn: () => CampaignsApi.index(filters),
    meta: {
      tags: ["campaigns"],
      errorMessage: t("donations.messages.fetch_campaigns_error"),
    },
    ...options,
  });
};

export const useDonationCategories = (
  filters: { perPage?: number; search?: string } = {},
  options?: Omit<UseQueryOptions<DonationCategoriesCollection, ApiError>, "queryKey">
) => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: ["donation-categories", "index", filters],
    queryFn: () => DonationCategoriesApi.index(filters),
    meta: {
      tags: ["donation-categories"],
      errorMessage: t("donations.messages.fetch_categories_error"),
    },
    ...options,
  });
};
