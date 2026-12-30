"use client";

import { useMemo } from "react";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import { useTranslation } from "@/context/i18n-context";
import { useIsMobile } from "@/hooks/use-mobile";
import type { useSpiritualTrackingState } from "../hooks/useSpiritualTrackingState";
import type { SpiritualTrackingResource } from "../types";
import { getTrackingColumns } from "./tracking-columns";

interface TrackingTableProps {
  state: ReturnType<typeof useSpiritualTrackingState>;
  selectedId?: string;
  onSelect: (member: SpiritualTrackingResource) => void;
}

const STATUSES = ["active", "inactive", "transferred"] as const;

export function TrackingTable({ state, selectedId, onSelect }: TrackingTableProps) {
  const { t } = useTranslation();
  const isCompact = useIsMobile();
  const { urlState, members, summary, total, isLoading } = state;

  const columns = useMemo(
    () => getTrackingColumns({ t, isCompact, selectedId, onSelect }),
    [t, isCompact, selectedId, onSelect],
  );

  // A filter that would leave the same list is only noise.
  const hasOtherStatuses = Boolean(summary && summary.active_members < summary.total_members);
  const filters: DataTableFilter[] = hasOtherStatuses || urlState.filters.status !== "all"
    ? [{
        key: "status",
        label: t("spiritual_tracking_page.status.label"),
        value: urlState.filters.status,
        onChange: (value: string) => urlState.setFilter("status", value),
        options: [
          { label: t("spiritual_tracking_page.status.all"), value: "all" },
          ...STATUSES.map((value) => ({ label: t(`spiritual_tracking_page.status.${value}`), value })),
        ],
      }]
    : [];

  return (
    <DataTable
      columns={columns}
      data={members}
      loading={isLoading}
      searchPlaceholder={t("spiritual_tracking_page.search_placeholder")}
      searchValue={urlState.search}
      onSearchChange={urlState.setSearch}
      filters={filters}
      onResetFilters={urlState.resetFilters}
      onRowClick={onSelect}
      isRowActive={(member) => member.id === selectedId}
      enableSorting={false}
      enableColumnOrdering={false}
      enableColumnSizing={false}
      emptyMessage={t("spiritual_tracking_page.empty")}
      pagination={{
        page: urlState.page,
        pageSize: urlState.perPage,
        total,
        onPageChange: urlState.setPage,
        onPageSizeChange: urlState.setPageSize,
      }}
    />
  );
}
