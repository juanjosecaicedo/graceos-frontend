import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { eventCollectionsApi } from "../api-client/event-collections";
import { collectionItemsApi } from "../api-client/items";
import type { CollectionFilters } from "../types";
import { collectionKeys } from "../types/event-collection-keys";
import type { ActivityFilters } from "../types/money";

/** Varias personas venden a la vez: el inventario envejece pronto. */
const LIVE = { staleTime: 15_000 };
const MAX_ITEMS = 200;

export const useCollections = (filters: CollectionFilters) =>
  useQuery({ ...LIVE, queryKey: collectionKeys.list(filters), queryFn: () => eventCollectionsApi.index(filters), placeholderData: keepPreviousData });

export const useCollection = (id: string) =>
  useQuery({ ...LIVE, queryKey: collectionKeys.summary(id), queryFn: () => eventCollectionsApi.get(id), select: ({ data }) => data });

export const useCollectionStats = (id: string, enabled: boolean) =>
  useQuery({ enabled, staleTime: 0, queryKey: collectionKeys.statistics(id), queryFn: () => eventCollectionsApi.getStatistics(id) });

export const useCollectionItems = (id: string) =>
  useQuery({
    ...LIVE,
    queryKey: collectionKeys.items(id),
    queryFn: () => collectionItemsApi.index({ event_collection_id: id, per_page: MAX_ITEMS }),
    select: ({ data }) => data,
  });

export const useCollectionActivity = (id: string, filters: ActivityFilters) =>
  useQuery({
    ...LIVE,
    queryKey: collectionKeys.activity(id, filters),
    queryFn: () => eventCollectionsApi.getActivity(id, filters),
    placeholderData: keepPreviousData,
  });

export const useStockMovements = (id: string) =>
  useInfiniteQuery({
    ...LIVE,
    queryKey: collectionKeys.movements(id),
    queryFn: ({ pageParam }) => eventCollectionsApi.getMovements(id, pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.current_page < meta.last_page ? meta.current_page + 1 : undefined),
  });
