"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/data-table";
import { handleGenericFilterChange } from "@/lib/utils";
import { getAuditLogColumns } from "./audit-log-columns";
import { AuditLogStatsCards } from "./audit-log-stats-cards";
import { useAuditLogsTableState } from "../hooks/useAuditLogsTableState";

export function AuditLogsContent() {
  const {
    t, locale, logsCollection, logs, isLoading, isFetching, refetch, filters, setFiltersData,
  } = useAuditLogsTableState();

  const pagination = useMemo(() => ({
    page: logsCollection?.meta.current_page ?? 1,
    pageSize: logsCollection?.meta.per_page ?? 10,
    total: logsCollection?.meta.total ?? 0,
  }), [logsCollection]);

  const columns = useMemo(() => getAuditLogColumns(t, locale), [t, locale]);

  return (
    <div className="flex flex-col gap-6 min-w-0">
      <AuditLogStatsCards logsCollection={logsCollection} isLoading={isLoading} />
      <DataTable
        columns={columns}
        data={logs}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        filters={filters}
        pagination={{
          page: pagination.page,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onPageChange: (p) => handleGenericFilterChange("page", p, setFiltersData),
          onPageSizeChange: (ps) => handleGenericFilterChange("per_page", ps, setFiltersData),
        }}
        enableSelection={false}
        enableSorting={false}
        emptyMessage={t("audit_logs.empty_message") || "No se encontraron registros de auditoría."}
      />
    </div>
  );
}
