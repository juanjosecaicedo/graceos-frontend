import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  EventCollectionItemFilters,
  EventCollectionItemCreateData,
  EventCollectionItemUpdateData,
} from "@/modules/event-collection-items/types";
import { eventCollectionItemsApi } from "../api-client/event-collection-items";

const itemKeys = {
  all: ["event-collection-items"] as const,
  lists: () => [...itemKeys.all, "list"] as const,
  list: (filters: EventCollectionItemFilters) => [...itemKeys.lists(), filters] as const,
  details: () => [...itemKeys.all, "detail"] as const,
  detail: (id: number | string) => [...itemKeys.details(), id] as const,
  byCollection: (collectionId: number) =>
    [...itemKeys.lists(), { event_collection_id: collectionId }] as const,
};

export const useEventCollectionItems = (filters: EventCollectionItemFilters = {}) => {
  return useQuery({
    queryKey: itemKeys.list(filters),
    queryFn: () => eventCollectionItemsApi.index(filters),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
};

export const useEventCollectionItem = (id: number) => {
  return useQuery({
    queryKey: itemKeys.detail(id),
    queryFn: () => eventCollectionItemsApi.get(id),
    enabled: !!id,
  });
};

export const useCreateEventCollectionItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: EventCollectionItemCreateData) => eventCollectionItemsApi.create(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: itemKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: itemKeys.byCollection(variables.event_collection_id),
      });
    },
  });
};

export const useUpdateEventCollectionItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: EventCollectionItemUpdateData & { id: number | string }) =>
      eventCollectionItemsApi.update(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: itemKeys.lists() });
      queryClient.invalidateQueries({ queryKey: itemKeys.detail(variables.id!) });
    },
  });
};

export const useDeleteEventCollectionItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => eventCollectionItemsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemKeys.lists() });
    },
  });
};
