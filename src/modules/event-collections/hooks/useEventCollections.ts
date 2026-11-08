import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { EventCollectionFilters, EventCollectionCreateData, EventCollectionUpdateData } from "@/modules/event-collections/types";
import { eventCollectionsApi } from "../api-client/event-collections";

export const eventCollectionKeys = {
  all: ["event-collections"] as const,
  lists: () => [...eventCollectionKeys.all, "list"] as const,
  list: (filters: EventCollectionFilters) => [...eventCollectionKeys.lists(), filters] as const,
  details: () => [...eventCollectionKeys.all, "detail"] as const,
  detail: (id: number | string) => [...eventCollectionKeys.details(), id] as const,
  stats: (id: number | string) => [...eventCollectionKeys.detail(id), "stats"] as const,
};

export const useEventCollections = (filters: EventCollectionFilters = {}) => {
  return useQuery({
    queryKey: eventCollectionKeys.list(filters),
    queryFn: () => eventCollectionsApi.index(filters),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
};

export const useEventCollection = (id: number) => {
  return useQuery({
    queryKey: eventCollectionKeys.detail(id),
    queryFn: () => eventCollectionsApi.get(id),
    enabled: !!id,
  });
};

export const useEventCollectionStats = (id: number) => {
  return useQuery({
    queryKey: eventCollectionKeys.stats(id),
    queryFn: () => eventCollectionsApi.getStats(id),
    enabled: !!id,
  });
};

export const useCreateEventCollection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: EventCollectionCreateData) => eventCollectionsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventCollectionKeys.lists() });
    },
  });
};

export const useUpdateEventCollection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: EventCollectionUpdateData & { id: number | string }) =>
      eventCollectionsApi.update(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: eventCollectionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: eventCollectionKeys.detail(variables.id!) });
    },
  });
};

export const useDeleteEventCollection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => eventCollectionsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventCollectionKeys.lists() });
    },
  });
};
