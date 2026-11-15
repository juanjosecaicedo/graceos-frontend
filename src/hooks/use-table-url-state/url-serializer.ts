import type {
  DateRangeUrlValue,
  SortDirection,
  SortMode,
  TableUrlSchema,
} from "./types";
import { getDateRangeKeys } from "./url-parsers";

export function setOrDeleteParam(
  params: URLSearchParams,
  key: string,
  value: string | undefined,
  defaultValue?: string,
) {
  const trimmed = value?.trim() ?? "";
  if (!trimmed || (defaultValue !== undefined && trimmed === defaultValue)) {
    params.delete(key);
  } else {
    params.set(key, trimmed);
  }
}

export function writeSchemaFilterParam(
  params: URLSearchParams,
  key: string,
  value: unknown,
  schema: TableUrlSchema,
) {
  const def = schema[key];
  if (!def) return;

  if (def.type === "string") {
    const strVal = typeof value === "string" ? value : "";
    setOrDeleteParam(params, key, strVal, def.defaultValue ?? "");
  } else if (def.type === "multi") {
    const arr = Array.isArray(value) ? value.map(String).filter(Boolean) : [];
    const defaultArr = def.defaultValue ?? [];
    const isDefault =
      arr.length === defaultArr.length &&
      arr.every((v, idx) => v === defaultArr[idx]);
    if (arr.length === 0 || isDefault) {
      params.delete(key);
    } else {
      params.set(key, arr.join(","));
    }
  } else if (def.type === "number") {
    const num = typeof value === "number" && Number.isFinite(value) ? value : undefined;
    if (num === undefined || num === def.defaultValue) {
      params.delete(key);
    } else {
      params.set(key, String(num));
    }
  } else if (def.type === "date-range") {
    const { fromKey, toKey } = getDateRangeKeys(key, def);
    const range = value as DateRangeUrlValue | undefined;
    setOrDeleteParam(params, fromKey, range?.from);
    setOrDeleteParam(params, toKey, range?.to);
  }
}

export function writeSortParams(
  params: URLSearchParams,
  sortKey: string,
  sortDirection: SortDirection,
  sortMode: SortMode,
  defaultKey: string,
  defaultDirection: SortDirection,
) {
  if (!sortKey || (sortKey === defaultKey && sortDirection === defaultDirection)) {
    params.delete("sort");
    params.delete("order");
    return;
  }

  if (sortMode === "spatie") {
    params.delete("order");
    params.set("sort", sortDirection === "desc" ? `-${sortKey}` : sortKey);
    return;
  }

  params.set("sort", sortKey);
  if (sortDirection === defaultDirection) {
    params.delete("order");
  } else {
    params.set("order", sortDirection);
  }
}

export function clearAllTableParams(
  params: URLSearchParams,
  schema: TableUrlSchema,
) {
  params.delete("search");
  params.delete("page");
  params.delete("per_page");
  params.delete("sort");
  params.delete("order");

  for (const [key, def] of Object.entries(schema)) {
    if (def.type === "date-range") {
      const { fromKey, toKey } = getDateRangeKeys(key, def);
      params.delete(fromKey);
      params.delete(toKey);
    } else {
      params.delete(key);
    }
  }
}
