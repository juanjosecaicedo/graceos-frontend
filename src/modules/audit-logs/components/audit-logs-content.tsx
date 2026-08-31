"use client"

import { useMemo, useState } from "react"
import type { DateRange } from "react-day-picker"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { handleGenericFilterChange } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"
import { useAuditLogs } from "../hooks/useAuditLogsQueries"
import { getAuditLogColumns } from "./audit-log-columns"
import { AuditLogStatsCards } from "./audit-log-stats-cards"
import type { AuditLogFilters } from "../types"

export function AuditLogsContent() {
  const { t } = useTranslation()
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)

  const [filtersData, setFiltersData] = useState<AuditLogFilters>({
    page: 1,
    per_page: 10,
    action: "all",
    entity: "all",
  })

  const dateFromStr = dateRange?.from ? dateRange.from.toISOString().split("T")[0] : undefined
  const dateToStr = dateRange?.to ? dateRange.to.toISOString().split("T")[0] : undefined

  const activeFilters = useMemo(
    () => ({
      ...filtersData,
      ...(dateFromStr && { date_from: dateFromStr }),
      ...(dateToStr && { date_to: dateToStr }),
    }),
    [filtersData, dateFromStr, dateToStr]
  )

  const { data: logsCollection, isLoading, isFetching, refetch } = useAuditLogs(activeFilters)

  const logs = useMemo(() => logsCollection?.data ?? [], [logsCollection])
  const entitiesList = useMemo(() => logsCollection?.meta?.entities ?? [], [logsCollection])

  const pagination = useMemo(
    () => ({
      page: logsCollection?.meta.current_page ?? 1,
      pageSize: logsCollection?.meta.per_page ?? 10,
      total: logsCollection?.meta.total ?? 0,
    }),
    [logsCollection]
  )

  const columns = useMemo(() => getAuditLogColumns(t), [t])

  const filters: DataTableFilter[] = useMemo(
    () => [
      {
        key: "action",
        label: t("audit_logs.filters.action") || "Acción",
        value: filtersData.action || "all",
        onChange: (val) => handleGenericFilterChange("action", val, setFiltersData),
        options: [
          { label: t("audit_logs.filters.all_actions") || "Todas las acciones", value: "all" },
          { label: "Creó (CREATED)", value: "CREATED" },
          { label: "Actualizó (UPDATED)", value: "UPDATED" },
          { label: "Eliminó (DELETED)", value: "DELETED" },
        ],
      },
      {
        key: "entity",
        label: t("audit_logs.filters.entity") || "Entidad",
        value: filtersData.entity || "all",
        onChange: (val) => handleGenericFilterChange("entity", val, setFiltersData),
        options: [
          { label: t("audit_logs.filters.all_entities") || "Todas las entidades", value: "all" },
          ...entitiesList.map((ent) => ({ label: ent.label, value: ent.key })),
        ],
      },
      {
        key: "date_range",
        label: t("audit_logs.filters.date_range") || "Rango de fechas",
        type: "date-range",
        dateValue: dateRange,
        onDateChange: (newRange) => {
          setDateRange(newRange)
          setFiltersData((prev) => ({ ...prev, page: 1 }))
        },
      },
    ],
    [filtersData.action, filtersData.entity, entitiesList, dateRange, t]
  )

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
          onPageChange: (page) => handleGenericFilterChange("page", page, setFiltersData),
          onPageSizeChange: (pageSize) => handleGenericFilterChange("per_page", pageSize, setFiltersData),
        }}
        enableSelection={false}
        enableSorting={false}
        emptyMessage={t("audit_logs.empty_message") || "No se encontraron registros de auditoría."}
      />
    </div>
  )
}
