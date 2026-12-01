"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type {
  ParsedSchemaFilters,
  SortDirection,
  TableUrlSchema,
  UseTableUrlStateOptions,
  UseTableUrlStateReturn,
} from "./types";
import {
  parsePageSize,
  parsePositiveInt,
  parseSchemaFilters,
  parseSortParams,
} from "./url-parsers";
import {
  clearAllTableParams,
  setOrDeleteParam,
  writeSchemaFilterParam,
  writeSortParams,
} from "./url-serializer";

const DEFAULT_ALLOWED_PAGE_SIZES = [5, 10, 25, 50] as const;

export function useTableUrlState<TSchema extends TableUrlSchema>(
  options: UseTableUrlStateOptions<TSchema>,
): UseTableUrlStateReturn<TSchema> {
  const {
    schema,
    defaultPage = 1,
    defaultPageSize = 10,
    allowedPageSizes = DEFAULT_ALLOWED_PAGE_SIZES,
    defaultSortKey = "",
    defaultSortDirection = "asc",
    sortMode = "split",
  } = options;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();

  const state = useMemo(() => {
    const params = new URLSearchParams(paramsString);
    const search = params.get("search") ?? "";
    const page = parsePositiveInt(params.get("page"), defaultPage);
    const perPage = parsePageSize(params.get("per_page"), defaultPageSize, allowedPageSizes);
    const { sortKey, sortDirection } = parseSortParams(
      params, sortMode, defaultSortKey, defaultSortDirection,
    );
    const filters = parseSchemaFilters(params, schema);

    const checkParams = new URLSearchParams(paramsString);
    const hasFilterDiff = Object.keys(schema).some((k) => {
      const def = schema[k];
      if (def.type === "date-range") {
        const val = filters[k] as { from?: string; to?: string } | undefined;
        return Boolean(val?.from || val?.to);
      }
      if (def.type === "multi") return (filters[k] as string[]).length > (def.defaultValue?.length ?? 0);
      if (def.type === "number") return filters[k] !== def.defaultValue;
      return filters[k] !== (def.defaultValue ?? "");
    });
    const hasActiveFilters = Boolean(search) || hasFilterDiff ||
      (Boolean(sortKey) && (sortKey !== defaultSortKey || sortDirection !== defaultSortDirection)) ||
      checkParams.has("search");

    return { search, page, perPage, sortKey, sortDirection, filters, hasActiveFilters };
  }, [paramsString, schema, defaultPage, defaultPageSize, allowedPageSizes, sortMode, defaultSortKey, defaultSortDirection]);

  const navigate = useCallback(
    (mutate: (next: URLSearchParams) => void, mode: "push" | "replace") => {
      const next = new URLSearchParams(paramsString);
      mutate(next);
      const nextStr = next.toString();
      if (nextStr === paramsString) return;
      const target = nextStr ? `${pathname}?${nextStr}` : pathname;
      if (mode === "push") router.push(target, { scroll: false });
      else router.replace(target, { scroll: false });
    },
    [paramsString, pathname, router],
  );

  const setSearch = useCallback(
    (value: string) => navigate((p) => {
      setOrDeleteParam(p, "search", value);
      p.delete("page");
    }, "replace"),
    [navigate],
  );

  const setFilter = useCallback(
    <K extends keyof TSchema>(key: K, value: ParsedSchemaFilters<TSchema>[K]) =>
      navigate((p) => {
        writeSchemaFilterParam(p, String(key), value, schema);
        p.delete("page");
      }, "replace"),
    [navigate, schema],
  );

  const setFilters = useCallback(
    (partial: Partial<ParsedSchemaFilters<TSchema>>) =>
      navigate((p) => {
        for (const [key, value] of Object.entries(partial)) {
          writeSchemaFilterParam(p, key, value, schema);
        }
        p.delete("page");
      }, "replace"),
    [navigate, schema],
  );

  const setSort = useCallback(
    (key: string, direction: SortDirection) =>
      navigate((p) => {
        writeSortParams(p, key, direction, sortMode, defaultSortKey, defaultSortDirection);
        p.delete("page");
      }, "replace"),
    [navigate, sortMode, defaultSortKey, defaultSortDirection],
  );

  const setPage = useCallback(
    (page: number) =>
      navigate((p) => {
        const safe = Number.isFinite(page) && page > defaultPage ? String(Math.floor(page)) : "";
        setOrDeleteParam(p, "page", safe);
      }, "push"),
    [navigate, defaultPage],
  );

  const setPageSize = useCallback(
    (perPage: number) =>
      navigate((p) => {
        const valid = allowedPageSizes.includes(perPage) ? perPage : defaultPageSize;
        setOrDeleteParam(p, "per_page", valid === defaultPageSize ? "" : String(valid));
        p.delete("page");
      }, "replace"),
    [navigate, allowedPageSizes, defaultPageSize],
  );

  const resetFilters = useCallback(
    (overrides?: Partial<ParsedSchemaFilters<TSchema>>) =>
      navigate((p) => {
        clearAllTableParams(p, schema);
        if (overrides) {
          for (const [key, value] of Object.entries(overrides)) {
            writeSchemaFilterParam(p, key, value, schema);
          }
        }
      }, "replace"),
    [navigate, schema],
  );

  return { ...state, setSearch, setFilter, setFilters, setSort, setPage, setPageSize, resetFilters };
}
