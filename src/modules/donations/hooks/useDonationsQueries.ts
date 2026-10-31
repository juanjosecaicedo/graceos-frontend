import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { DonationsCollection, Filters } from "@/modules/donations/types/donations";
import { DonationsApi } from "@/modules/donations/api-client/donations";
import { useTranslation } from "@/context/i18n-context";

export const useDonations = (
  filters: Filters,
  options?: Omit<UseQueryOptions<DonationsCollection, ApiError>, "queryKey">
) => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: ["donations", "index", filters],
    queryFn: () => DonationsApi.index(filters),
    meta: {
      tags: ["donations"],
      errorMessage: t("donations.messages.fetch_donations_error"),
    },
    ...options,
  });
};
