import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import { PrayerRequestResource } from "../types";
import {
  PRAYER_REQUESTS_TABLE_SCHEMA,
  prayerRequestFiltersFromUrl,
} from "./prayerRequestFiltersFromUrl";
import { usePrayerRequests } from "./usePrayerRequestsQueries";
import { usePrayerRequestsMutations } from "./usePrayerRequestsMutations";

export const usePrayerRequestsContentState = () => {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();

  const canCreate = hasPermission(PERMISSIONS.PRAYER_REQUESTS.CREATE);
  const canEdit = hasPermission(PERMISSIONS.PRAYER_REQUESTS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.PRAYER_REQUESTS.DELETE);
  const canModerate = hasPermission(PERMISSIONS.PRAYER_REQUESTS.MODERATE);

  const urlState = useTableUrlState({
    schema: PRAYER_REQUESTS_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 15,
    allowedPageSizes: [5, 10, 15, 25, 50],
    defaultSortKey: "created_at",
    defaultSortDirection: "desc",
  });

  const filtersData = useMemo(
    () => prayerRequestFiltersFromUrl(urlState),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      urlState.search,
      urlState.filters.status,
      urlState.filters.visibility,
      urlState.filters.category,
      urlState.filters.attention,
      urlState.page,
      urlState.perPage,
      urlState.sortKey,
      urlState.sortDirection,
    ]
  );

  const [selectedRequest, setSelectedRequest] =
    useState<PrayerRequestResource | null>(null);
  const [answerOpen, setAnswerOpen] = useState(false);

  const { data, isLoading, refetch } = usePrayerRequests(filtersData);
  const prayerRequests = useMemo(() => data?.data ?? [], [data]);
  const total = data?.meta?.total ?? 0;

  const { isLoading: isMutating, ...mutationOps } = usePrayerRequestsMutations();

  return {
    router,
    locale,
    t,
    canCreate,
    canEdit,
    canDelete,
    canModerate,
    urlState,
    selectedRequest,
    setSelectedRequest,
    answerOpen,
    setAnswerOpen,
    prayerRequests,
    total,
    isLoading,
    isMutating,
    refetch,
    ...mutationOps,
  };
};
