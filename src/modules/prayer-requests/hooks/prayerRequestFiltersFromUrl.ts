import {
  PrayerRequestCategory,
  PrayerRequestFilters,
  PrayerRequestStatus,
  PrayerRequestVisibility,
} from "../types";

export const PRAYER_REQUESTS_TABLE_SCHEMA = {
  status: { type: "string", defaultValue: "all" },
  visibility: { type: "string", defaultValue: "all" },
  category: { type: "string", defaultValue: "all" },
  attention: { type: "string", defaultValue: "all" },
} as const;

interface UrlState {
  search: string;
  filters: Record<keyof typeof PRAYER_REQUESTS_TABLE_SCHEMA, string>;
  page: number;
  perPage: number;
  sortKey?: string | null;
  sortDirection: "asc" | "desc";
}

const pick = <T extends string>(value: string): T | undefined =>
  value && value !== "all" ? (value as T) : undefined;

/** Turns the table's URL state into the filters the API understands. */
export const prayerRequestFiltersFromUrl = (urlState: UrlState): PrayerRequestFilters => ({
  search: urlState.search || undefined,
  status: pick<PrayerRequestStatus>(urlState.filters.status),
  visibility: pick<PrayerRequestVisibility>(urlState.filters.visibility),
  category: pick<PrayerRequestCategory>(urlState.filters.category),
  is_urgent: urlState.filters.attention === "urgent" ? true : undefined,
  needs_renewal: urlState.filters.attention === "needs_renewal" ? true : undefined,
  page: urlState.page,
  per_page: urlState.perPage,
  sort_by: (urlState.sortKey || "created_at") as PrayerRequestFilters["sort_by"],
  sort_order: urlState.sortDirection,
});
