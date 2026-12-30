import { useMemo } from "react";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useChurchScope } from "@/modules/church-scope/context";
import type { SpiritualLevelFilter, SpiritualTrackingFilters } from "../types";
import { LEVEL_FILTERS } from "../utils/levels";
import { useSpiritualTracking } from "./useSpiritualTrackingQueries";

export type TrackingQueue = "all" | "without_participation" | "not_baptized" | "unassigned";

const SCHEMA = {
  queue: { type: "string", defaultValue: "all", allowedValues: ["all", "without_participation", "not_baptized"] },
  level: { type: "string", defaultValue: "all", allowedValues: ["all", ...LEVEL_FILTERS] },
  status: { type: "string", defaultValue: "all", allowedValues: ["all", "active", "inactive", "transferred"] },
} as const;

/** Filters, order and page live in the URL; the server applies them to the whole church. */
export function useSpiritualTrackingState() {
  const { churchId } = useChurchScope();
  const urlState = useTableUrlState({
    schema: SCHEMA,
    defaultPageSize: 25,
    defaultSortKey: "participation",
    defaultSortDirection: "asc",
  });
  const { search, page, perPage, sortKey, sortDirection, filters, setFilters } = urlState;
  const { queue, level, status } = filters;

  const query = useMemo<SpiritualTrackingFilters>(() => ({
    church_id: churchId,
    search: search || undefined,
    page,
    per_page: perPage,
    sort_by: sortKey === "name" ? "name" : "participation",
    sort_order: sortDirection,
    status,
    spiritual_level: level,
    has_participation: queue === "without_participation" ? 0 : undefined,
    baptized: queue === "not_baptized" ? 0 : undefined,
  }), [churchId, search, page, perPage, sortKey, sortDirection, status, level, queue]);

  const { data, isLoading, isError, refetch } = useSpiritualTracking(query);

  // "Unassigned" is the same filter in the queues and in the levels bar.
  const activeQueue: TrackingQueue = queue === "all" && level === "unassigned" ? "unassigned" : (queue as TrackingQueue);

  const setQueue = (next: TrackingQueue) =>
    setFilters(next === "unassigned"
      ? { queue: "all", level: "unassigned" }
      : { queue: next, level: level === "unassigned" ? "all" : level });

  const toggleLevel = (next: SpiritualLevelFilter) => setFilters({ level: level === next ? "all" : next });

  return {
    urlState,
    members: data?.data ?? [],
    summary: data?.meta?.summary,
    total: data?.meta?.total ?? 0,
    level,
    activeQueue,
    setQueue,
    toggleLevel,
    isLoading,
    isError,
    refetch,
  };
}
