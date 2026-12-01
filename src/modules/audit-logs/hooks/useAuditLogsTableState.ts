import { useMemo } from "react";
import { useTranslation } from "@/context/i18n-context";
import { dateRangeFromUrl, dateRangeToUrl, useTableUrlState } from "@/hooks/use-table-url-state";
import type { DataTableFilter } from "@/components/data-table";
import { useAuditLogs } from "./useAuditLogsQueries";
import type { AuditLogFilters } from "../types";

const AUDIT_LOGS_TABLE_SCHEMA = {
  action: { type: "string", defaultValue: "all", allowedValues: ["all", "CREATED", "UPDATED", "DELETED"] },
  entity: { type: "string", defaultValue: "all" },
  date_range: { type: "date-range", fromKey: "date_from", toKey: "date_to" },
} as const;

export function useAuditLogsTableState() {
  const { t, locale } = useTranslation();
  const urlState = useTableUrlState({ schema: AUDIT_LOGS_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 10 });
  const dateRange = useMemo(() => dateRangeFromUrl(urlState.filters.date_range), [urlState.filters.date_range]);

  const activeFilters: AuditLogFilters = useMemo(() => ({
    page: urlState.page,
    per_page: urlState.perPage,
    action: urlState.filters.action,
    entity: urlState.filters.entity,
    ...(urlState.filters.date_range?.from && { date_from: urlState.filters.date_range.from }),
    ...(urlState.filters.date_range?.to && { date_to: urlState.filters.date_range.to }),
  }), [urlState.page, urlState.perPage, urlState.filters]);

  const { data: logsCollection, isLoading, isFetching, refetch } = useAuditLogs(activeFilters);
  const logs = useMemo(() => logsCollection?.data ?? [], [logsCollection]);
  const entitiesList = useMemo(() => logsCollection?.meta?.entities ?? [], [logsCollection]);

  const filters: DataTableFilter[] = useMemo(() => [
    {
      key: "action", label: t("audit_logs.filters.action") || "Acción", value: urlState.filters.action,
      onChange: (val) => urlState.setFilter("action", val),
      options: [
        { label: t("audit_logs.filters.all_actions") || "Todas las acciones", value: "all" },
        { label: `${t("audit_logs.badge.created") || "Creado"} (CREATED)`, value: "CREATED" },
        { label: `${t("audit_logs.badge.updated") || "Actualizado"} (UPDATED)`, value: "UPDATED" },
        { label: `${t("audit_logs.badge.deleted") || "Eliminado"} (DELETED)`, value: "DELETED" },
      ],
    },
    {
      key: "entity", label: t("audit_logs.filters.entity") || "Entidad", value: urlState.filters.entity,
      onChange: (val) => urlState.setFilter("entity", val),
      options: [
        { label: t("audit_logs.filters.all_entities") || "Todas las entidades", value: "all" },
        ...entitiesList.map((ent) => ({ label: ent.label, value: ent.key })),
      ],
    },
    {
      key: "date_range", label: t("audit_logs.filters.date_range") || "Rango de fechas", type: "date-range",
      dateValue: dateRange,
      onDateChange: (newRange) => urlState.setFilter("date_range", dateRangeToUrl(newRange)),
    },
  ], [urlState, entitiesList, dateRange, t]);

  return {
    t, locale, logsCollection, logs, isLoading, isFetching, refetch, filters, urlState,
  };
}

