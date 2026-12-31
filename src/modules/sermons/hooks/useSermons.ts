import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { sermonsApi } from "../api-client/sermons";
import type { SermonFilters } from "../types";
import { sermonKeys } from "../types/sermon-keys";

export const useSermons = (filters: SermonFilters = {}) =>
  useQuery({ queryKey: sermonKeys.list(filters), queryFn: () => sermonsApi.index(filters), placeholderData: keepPreviousData });

export const useSermon = (id: string) =>
  useQuery({ queryKey: sermonKeys.detail(id), queryFn: () => sermonsApi.get(id) });

/** Predicadores de las prédicas más recientes de una iglesia, sin repetir. */
export const useRecentSpeakers = (churchId?: number) => {
  const filters = { church_id: churchId, per_page: 50 };
  return useQuery({
    queryKey: sermonKeys.list(filters),
    queryFn: () => sermonsApi.index(filters),
    enabled: Boolean(churchId),
    select: ({ data }) => [...new Set(data.map(({ attributes }) => attributes.speaker_name))].sort(),
  });
};
