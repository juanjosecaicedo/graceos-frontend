import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "@/modules/teams/hooks/useDebouncedValue";
import { seriesApi } from "../api-client/series";
import type { SeriesFilters } from "../types/series";
import { seriesKeys } from "../types/sermon-keys";

export const useSeriesList = (filters: SeriesFilters = {}, enabled = true) =>
  useQuery({ enabled, queryKey: seriesKeys.list(filters), queryFn: () => seriesApi.index(filters), placeholderData: keepPreviousData });

export const useSeries = (id?: string | number) =>
  useQuery({ queryKey: seriesKeys.detail(id ?? ""), queryFn: () => seriesApi.get(id!), enabled: Boolean(id) });

/** Series paginadas y con búsqueda para los selectores. */
export const useSeriesOptions = (search: string, enabled: boolean, churchId?: number) => {
  const debounced = useDebouncedValue(search, 300);
  const filters = { church_id: churchId, search: debounced || undefined, per_page: 20 };

  return useInfiniteQuery({
    queryKey: [...seriesKeys.lists(), "options", filters],
    queryFn: ({ pageParam }) => seriesApi.index({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.current_page < meta.last_page ? meta.current_page + 1 : undefined),
    enabled,
  });
};
