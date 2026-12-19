import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { prayerWallApi } from "../api-client/prayer-wall";
import { prayerRequestKeys } from "../types";

const nextPage = (last: { meta: { current_page: number; last_page: number } }) =>
  last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined;

export const usePrayerRequestStatistics = () =>
  useQuery({
    queryKey: prayerRequestKeys.statistics(),
    queryFn: () => prayerWallApi.statistics(),
    staleTime: 1000 * 60,
  });

export const usePrayerWallSettings = (churchId?: number) =>
  useQuery({
    queryKey: prayerRequestKeys.settings(churchId),
    queryFn: () => prayerWallApi.settings(churchId),
    enabled: Boolean(churchId),
  });

export const usePrayerRequestUpdates = (id: string | number) =>
  useInfiniteQuery({
    queryKey: prayerRequestKeys.updates(id),
    queryFn: ({ pageParam }) => prayerWallApi.updates(id, { page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });

export const usePrayerRequestEncouragements = (id: string | number) =>
  useInfiniteQuery({
    queryKey: prayerRequestKeys.encouragements(id),
    queryFn: ({ pageParam }) => prayerWallApi.encouragements(id, { page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });

export const usePrayerRequestPrayers = (id: string | number) =>
  useInfiniteQuery({
    queryKey: prayerRequestKeys.prayers(id),
    queryFn: ({ pageParam }) => prayerWallApi.prayers(id, { page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });
