import { useMemo } from "react";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import { DonationCertificateFilters } from "../types";
import { useDonationCertificates } from "./useDonationCertificates";

const CERTIFICATES_TABLE_SCHEMA = {
  year: { type: "number" },
  church_id: { type: "number" },
} as const;

export const useDonationCertificatesContentState = () => {
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canCreate =
    hasPermission(PERMISSIONS.INCOMES.CREATE) ||
    hasPermission("create_donations");

  const urlState = useTableUrlState({
    schema: CERTIFICATES_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 15,
    allowedPageSizes: [5, 10, 15, 25, 50],
  });

  const filtersData: DonationCertificateFilters = useMemo(
    () => ({
      year: urlState.filters.year,
      church_id: urlState.filters.church_id,
      page: urlState.page,
      per_page: urlState.perPage,
    }),
    [urlState.filters.year, urlState.filters.church_id, urlState.page, urlState.perPage]
  );

  const { data, isLoading, refetch } = useDonationCertificates(filtersData);
  const certificates = useMemo(() => data?.data ?? [], [data]);
  const total = data?.meta?.total ?? 0;

  return {
    locale,
    t,
    canCreate,
    urlState,
    certificates,
    total,
    isLoading,
    refetch,
  };
};
