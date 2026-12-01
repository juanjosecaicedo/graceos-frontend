"use client";

import { useMemo } from "react";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { createDonationCertificateColumns } from "./donation-certificate-columns";
import { GenerateCertificateDialog } from "./generate-certificate-dialog";
import { useDonationCertificatesContentState } from "../hooks/useDonationCertificatesContentState";

export default function DonationCertificatesContent() {
  const s = useDonationCertificatesContentState();
  const { urlState } = s;
  const columns = useMemo(
    () => createDonationCertificateColumns(s.t, s.locale),
    [s.t, s.locale]
  );

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 6 }, (_, i) => currentYear - i);

  const filters: DataTableFilter[] = [
    {
      key: "year",
      label: s.t("donation_certificates.filters.year_label"),
      value: urlState.filters.year?.toString() ?? "all",
      onChange: (v) =>
        urlState.setFilter("year", v === "all" ? undefined : Number(v)),
      options: [
        { label: s.t("donation_certificates.filters.all_years"), value: "all" },
        ...yearOptions.map((y) => ({ label: String(y), value: String(y) })),
      ],
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={s.certificates}
      filters={filters}
      onResetFilters={urlState.resetFilters}
      loading={s.isLoading}
      onRefresh={s.refetch}
      churchValue={urlState.filters.church_id ?? null}
      onChangeChurch={(churchId) =>
        urlState.setFilter("church_id", churchId ?? undefined)
      }
      pagination={{
        page: urlState.page,
        pageSize: urlState.perPage,
        total: s.total,
        onPageChange: urlState.setPage,
        onPageSizeChange: urlState.setPageSize,
      }}
      toolbar={s.canCreate ? <GenerateCertificateDialog /> : undefined}
      emptyMessage={s.t("donation_certificates.list.empty")}
    />
  );
}
