import { useTableUrlState } from "@/hooks/use-table-url-state";
import type { SermonFilters } from "../types";
import { useSermons } from "./useSermons";

export const STATUSES = ["all", "published", "draft"] as const;
const PAGE_SIZE = 15;
const PUBLISHED: Record<string, string | undefined> = { published: "1", draft: "0" };
const SCHEMA = {
  status: { type: "string", defaultValue: "all", allowedValues: STATUSES },
  /** Id de una serie, `none` para las que no tienen o `all`. */
  series: { type: "string", defaultValue: "all" },
} as const;
const URL_OPTIONS = { schema: SCHEMA, defaultPageSize: PAGE_SIZE, allowedPageSizes: [PAGE_SIZE] };

/** Filtros de la biblioteca, guardados en la URL, con sus resultados. */
export function useSermonLibrary() {
  const url = useTableUrlState(URL_OPTIONS);
  const { search, page, perPage, filters: { status, series } } = url;

  const filters: SermonFilters = {
    search: search || undefined,
    is_published: PUBLISHED[status],
    sermon_series_id: /^\d+$/.test(series) ? Number(series) : undefined,
    without_series: series === "none" ? 1 : undefined,
    page,
    per_page: perPage,
  };
  const query = useSermons(filters);
  /** No hay prédicas, ni siquiera sin filtros. */
  const isEmpty = !url.hasActiveFilters && query.data?.meta.total === 0;

  return { url, query, isEmpty };
}
