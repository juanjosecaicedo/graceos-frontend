import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import { ReadingPlanCategory, ReadingPlanFilters } from "../types";
import { useReadingPlans } from "./useReadingPlansQueries";
import { useReadingPlansMutations } from "./useReadingPlansMutations";

const READING_PLANS_TABLE_SCHEMA = {
  category: { type: "string", defaultValue: "all" },
  is_published: { type: "string", defaultValue: "all" },
  church_id: { type: "number" },
} as const;

export const useReadingPlansContentState = () => {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();

  const canCreate = hasPermission(PERMISSIONS.READING_PLANS.CREATE);
  const canEdit = hasPermission(PERMISSIONS.READING_PLANS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.READING_PLANS.DELETE);

  const urlState = useTableUrlState({
    schema: READING_PLANS_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 15,
    allowedPageSizes: [5, 10, 15, 25, 50],
  });

  const filtersData: ReadingPlanFilters = useMemo(
    () => ({
      search: urlState.search || undefined,
      category: urlState.filters.category !== "all" ? (urlState.filters.category as ReadingPlanCategory) : undefined,
      is_published: urlState.filters.is_published !== "all" ? urlState.filters.is_published : undefined,
      church_id: urlState.filters.church_id,
      page: urlState.page,
      per_page: urlState.perPage,
    }),
    [urlState.search, urlState.filters, urlState.page, urlState.perPage]
  );

  const { data, isLoading, refetch } = useReadingPlans(filtersData);
  const plans = useMemo(() => data?.data ?? [], [data]);
  const total = data?.meta?.total ?? 0;
  const { destroy } = useReadingPlansMutations();

  return {
    router, locale, t, canCreate, canEdit, canDelete, urlState,
    plans, total, isLoading, refetch, destroy,
  };
};
