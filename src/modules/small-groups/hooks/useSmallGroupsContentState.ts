import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import {
  SmallGroupCategory,
  SmallGroupFilters,
  SmallGroupMeetingDay,
  SmallGroupStatus,
} from "../types";
import { useSmallGroups } from "./useSmallGroupsQueries";
import { useSmallGroupsMutations } from "./useSmallGroupsMutations";

const SMALL_GROUPS_TABLE_SCHEMA = {
  category: { type: "string", defaultValue: "all" },
  meeting_day: { type: "string", defaultValue: "all" },
  status: { type: "string", defaultValue: "all" },
  church_id: { type: "number" },
} as const;

export const useSmallGroupsContentState = () => {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();

  const canCreate = hasPermission(PERMISSIONS.SMALL_GROUPS.CREATE);
  const canEdit = hasPermission(PERMISSIONS.SMALL_GROUPS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.SMALL_GROUPS.DELETE);

  const urlState = useTableUrlState({
    schema: SMALL_GROUPS_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 15,
    allowedPageSizes: [5, 10, 15, 25, 50],
  });

  const filtersData: SmallGroupFilters = useMemo(
    () => ({
      search: urlState.search || undefined,
      category: urlState.filters.category !== "all" ? (urlState.filters.category as SmallGroupCategory) : undefined,
      meeting_day: urlState.filters.meeting_day !== "all" ? (urlState.filters.meeting_day as SmallGroupMeetingDay) : undefined,
      status: urlState.filters.status !== "all" ? (urlState.filters.status as SmallGroupStatus) : undefined,
      church_id: urlState.filters.church_id,
      page: urlState.page,
      per_page: urlState.perPage,
    }),
    [urlState.search, urlState.filters, urlState.page, urlState.perPage]
  );

  const { data, isLoading, refetch } = useSmallGroups(filtersData);
  const smallGroups = useMemo(() => data?.data ?? [], [data]);
  const total = data?.meta?.total ?? 0;
  const { destroy } = useSmallGroupsMutations();

  return {
    router, locale, t, canCreate, canEdit, canDelete, urlState,
    smallGroups, total, isLoading, refetch, destroy,
  };
};
