import type { DateRangeUrlValue, TableUrlSchema, TableUrlState } from "./types";

export interface BackendParamsOptions<TSchema extends TableUrlSchema> {
  style?: "flat" | "jsonapi";
  paramMap?: Partial<Record<keyof TSchema | "search" | "page" | "per_page" | "sort", string>>;
  omitDefaults?: Partial<Record<keyof TSchema, string>>;
}

/**
 * Maps parsed URL table state into query params expected by Laravel endpoints.
 * Supports both flat params (`status=active&page=2`) and JSON:API (`filter[status]=active&page[number]=2`).
 */
export function toBackendParams<TSchema extends TableUrlSchema>(
  state: Pick<TableUrlState<TSchema>, "search" | "page" | "perPage" | "sortKey" | "sortDirection" | "filters">,
  options: BackendParamsOptions<TSchema> = {},
): Record<string, string | number | string[] | undefined> {
  const style = options.style ?? "flat";
  const paramMap = (options.paramMap ?? {}) as Record<string, string | undefined>;
  const omitDefaults = (options.omitDefaults ?? {}) as Record<string, string | undefined>;
  const out: Record<string, string | number | string[] | undefined> = {};

  const pageKey = paramMap.page ?? (style === "jsonapi" ? "page[number]" : "page");
  const sizeKey = paramMap.per_page ?? (style === "jsonapi" ? "page[size]" : "per_page");
  out[pageKey] = state.page;
  out[sizeKey] = state.perPage;

  if (state.search.trim()) {
    const searchKey = paramMap.search ?? (style === "jsonapi" ? "filter[search]" : "search");
    out[searchKey] = state.search.trim();
  }

  if (state.sortKey) {
    const sortParam = paramMap.sort ?? "sort";
    if (style === "jsonapi") {
      out[sortParam] = state.sortDirection === "desc" ? `-${state.sortKey}` : state.sortKey;
    } else {
      out[sortParam] = state.sortKey;
      out["order"] = state.sortDirection;
    }
  }

  for (const [rawKey, value] of Object.entries(state.filters)) {
    if (value === undefined || value === null) continue;
    const mapped = paramMap[rawKey] ?? (style === "jsonapi" ? `filter[${rawKey}]` : rawKey);

    if (Array.isArray(value)) {
      if (value.length > 0) out[mapped] = value;
    } else if (typeof value === "object") {
      const range = value as DateRangeUrlValue;
      if (range.from) out[style === "jsonapi" ? `filter[${rawKey}_from]` : `${rawKey}_from`] = range.from;
      if (range.to) out[style === "jsonapi" ? `filter[${rawKey}_to]` : `${rawKey}_to`] = range.to;
    } else if (typeof value === "string") {
      const defaultVal = omitDefaults[rawKey];
      if (value !== "" && value !== "all" && value !== defaultVal) {
        out[mapped] = value;
      }
    } else if (typeof value === "number") {
      out[mapped] = value;
    }
  }

  return out;
}
