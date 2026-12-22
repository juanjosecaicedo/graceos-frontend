import { DataTableFilter } from "@/components/data-table";
import { UseTableUrlStateReturn } from "@/hooks/use-table-url-state";
import { PRAYER_REQUEST_CATEGORIES } from "../types";
import { PRAYER_REQUESTS_TABLE_SCHEMA } from "../hooks/prayerRequestFiltersFromUrl";

type TFn = (key: string) => string;

type FilterState = UseTableUrlStateReturn<typeof PRAYER_REQUESTS_TABLE_SCHEMA>;
type FilterKey = keyof typeof PRAYER_REQUESTS_TABLE_SCHEMA;

const option = (label: string, value: string) => ({ label, value });

/** Status, visibility, category and attention (urgent / to renew) filters of the list. */
export function createPrayerRequestFilters(t: TFn, urlState: FilterState): DataTableFilter[] {
  const all = option(t("prayer_requests.filters.all"), "all");
  const set = (key: FilterKey) => (value: string) => urlState.setFilter(key, value);

  return [
    {
      key: "status", label: t("prayer_requests.filters.status_label"), value: urlState.filters.status,
      onChange: set("status"),
      options: [all, ...(["active", "answered", "archived"] as const).map((st) =>
        option(t(`prayer_requests.status.${st}`), st))],
    },
    {
      key: "category", label: t("prayer_requests.filters.category_label"), value: urlState.filters.category,
      onChange: set("category"),
      options: [all, ...PRAYER_REQUEST_CATEGORIES.map((c) => option(t(`prayer_requests.category.${c}`), c))],
    },
    {
      key: "attention", label: t("prayer_requests.filters.attention_label"), value: urlState.filters.attention,
      onChange: set("attention"),
      options: [
        all,
        option(t("prayer_requests.filters.only_urgent"), "urgent"),
        option(t("prayer_requests.filters.only_needs_renewal"), "needs_renewal"),
      ],
    },
    {
      key: "visibility", label: t("prayer_requests.filters.visibility_label"), value: urlState.filters.visibility,
      onChange: set("visibility"),
      options: [all, ...(["public", "pastoral_only", "anonymous"] as const).map((v) =>
        option(t(`prayer_requests.visibility.${v}`), v))],
    },
  ];
}
