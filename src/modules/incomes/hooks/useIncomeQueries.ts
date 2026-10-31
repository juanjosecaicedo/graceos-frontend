import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { IncomesCollection, Filters } from "@/modules/incomes/types/incomes";
import { IncomesApi } from "@/modules/incomes/api-client/incomes";
import { Root as StatsRoot } from "@/modules/incomes/types/stats";
import { useTranslation } from "@/context/i18n-context";

export const useIncomes = (
  filters: Filters,
  options?: Omit<UseQueryOptions<IncomesCollection, ApiError>, "queryKey">
) => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: ["incomes", "index", filters],
    queryFn: () => IncomesApi.index(filters),
    meta: {
      tags: ["incomes"],
      errorMessage: t("incomes.messages.fetch_error"),
    },
    ...options,
  });
};

export const useNotInvoicedIncomes = (
  filters: { search?: string; page?: number; per_page?: number; church_id?: number } = {},
  options?: Omit<UseQueryOptions<IncomesCollection, ApiError>, "queryKey">
) => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: ["incomes", "not-invoiced", filters],
    queryFn: () => IncomesApi.getNotInvoiced(filters),
    meta: {
      tags: ["incomes"],
      errorMessage: t("incomes.messages.not_invoiced_fetch_error"),
    },
    ...options,
  });
};

export const useIncomeStats = (
  { churchId, year }: { churchId?: number; year?: number } = {},
  options?: Omit<UseQueryOptions<StatsRoot, ApiError>, "queryKey">
) => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: ["incomes", "stats", churchId, year],
    queryFn: () => IncomesApi.getStats({ churchId, year }),
    meta: {
      tags: ["incomes"],
      errorMessage: t("incomes.messages.stats_fetch_error"),
    },
    ...options,
  });
};
