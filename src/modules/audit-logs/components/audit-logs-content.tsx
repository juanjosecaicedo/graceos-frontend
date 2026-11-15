"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/data-table";
import { getAuditLogColumns } from "./audit-log-columns";
import { AuditLogStatsCards } from "./audit-log-stats-cards";
import { useAuditLogsTableState } from "../hooks/useAuditLogsTableState";

export function AuditLogsContent() {
  const {
    t, locale, logsCollection, logs, isLoading, isFetching, refetch, filters, urlState,
  } = useAuditLogsTableState();

  const columns = useMemo(() => getAuditLogColumns(t, locale), [t, locale]);

  return (
    <div className="flex flex-col gap-6 min-w-0">
      <AuditLogStatsCards logsCollection={logsCollection} isLoading={isLoading} />
      <DataTable
        columns={columns}
        data={logs}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        filters={filters}
        onResetFilters={urlState.resetFilters}
        pagination={{
          page: urlState.page,
          pageSize: urlState.perPage,
          total: logsCollection?.meta.total ?? 0,
          onPageChange: urlState.setPage,
          onPageSizeChange: urlState.setPageSize,
        }}
        enableSelection={false}
        enableSorting={false}
        emptyMessage={t("audit_logs.empty_message") || "No se encontraron registros de auditoría."}
      />
    </div>
  );
}
