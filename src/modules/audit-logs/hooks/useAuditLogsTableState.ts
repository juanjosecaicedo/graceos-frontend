import { useState, useMemo } from "react";
import type { DateRange } from "react-day-picker";
import { useTranslation } from "@/context/i18n-context";
import { handleGenericFilterChange } from "@/lib/utils";
import type { DataTableFilter } from "@/components/data-table";
import { useAuditLogs } from "./useAuditLogsQueries";
import type { AuditLogFilters } from "../types";

export function useAuditLogsTableState() {
  const { t, locale } = useTranslation();
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [filtersData, setFiltersData] = useState<AuditLogFilters>({
    page: 1, per_page: 10, action: "all", entity: "all",
  });

  const dateFromStr = dateRange?.from ? dateRange.from.toISOString().split("T")[0] : undefined;
  const dateToStr = dateRange?.to ? dateRange.to.toISOString().split("T")[0] : undefined;

  const activeFilters = useMemo(() => ({
    ...filtersData,
    ...(dateFromStr && { date_from: dateFromStr }),
    ...(dateToStr && { date_to: dateToStr }),
  }), [filtersData, dateFromStr, dateToStr]);

  const { data: logsCollection, isLoading, isFetching, refetch } = useAuditLogs(activeFilters);
  const logs = useMemo(() => logsCollection?.data ?? [], [logsCollection]);
  const entitiesList = useMemo(() => logsCollection?.meta?.entities ?? [], [logsCollection]);

  const filters: DataTableFilter[] = useMemo(() => [
    {
      key: "action", label: t("audit_logs.filters.action") || "Acción", value: filtersData.action || "all",
      onChange: (val) => handleGenericFilterChange("action", val, setFiltersData),
      options: [
        { label: t("audit_logs.filters.all_actions") || "Todas las acciones", value: "all" },
        { label: `${t("audit_logs.badge.created") || "Creado"} (CREATED)`, value: "CREATED" },
        { label: `${t("audit_logs.badge.updated") || "Actualizado"} (UPDATED)`, value: "UPDATED" },
        { label: `${t("audit_logs.badge.deleted") || "Eliminado"} (DELETED)`, value: "DELETED" },
      ],
    },
    {
      key: "entity", label: t("audit_logs.filters.entity") || "Entidad", value: filtersData.entity || "all",
      onChange: (val) => handleGenericFilterChange("entity", val, setFiltersData),
      options: [
        { label: t("audit_logs.filters.all_entities") || "Todas las entidades", value: "all" },
        ...entitiesList.map((ent) => ({ label: ent.label, value: ent.key })),
      ],
    },
    {
      key: "date_range", label: t("audit_logs.filters.date_range") || "Rango de fechas", type: "date-range",
      dateValue: dateRange,
      onDateChange: (newRange) => { setDateRange(newRange); setFiltersData((prev) => ({ ...prev, page: 1 })); },
    },
  ], [filtersData.action, filtersData.entity, entitiesList, dateRange, t]);

  return {
    t, locale, logsCollection, logs, isLoading, isFetching, refetch, filters, filtersData, setFiltersData,
  };
}

