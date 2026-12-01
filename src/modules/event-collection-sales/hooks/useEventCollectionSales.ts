import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  EventCollectionSaleFilters,
  EventCollectionSaleCreateData,
  EventCollectionSaleUpdateData,
} from "@/modules/event-collection-sales/types";
import { eventCollectionSalesApi } from "../api-client/event-collection-sales";

const saleKeys = {
  all: ["event-collection-sales"] as const,
  lists: () => [...saleKeys.all, "list"] as const,
  list: (filters: EventCollectionSaleFilters) => [...saleKeys.lists(), filters] as const,
  details: () => [...saleKeys.all, "detail"] as const,
  detail: (id: number | string) => [...saleKeys.details(), id] as const,
  byItem: (itemId: number) =>
    [...saleKeys.lists(), { event_collection_item_id: itemId }] as const,
};

export const useEventCollectionSales = (filters: EventCollectionSaleFilters = {}) => {
  return useQuery({
    queryKey: saleKeys.list(filters),
    queryFn: () => eventCollectionSalesApi.index(filters),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
};

export const useEventCollectionSale = (id: number) => {
  return useQuery({
    queryKey: saleKeys.detail(id),
    queryFn: () => eventCollectionSalesApi.get(id),
    enabled: !!id,
  });
};

export const useCreateEventCollectionSale = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: EventCollectionSaleCreateData) => eventCollectionSalesApi.create(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: saleKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: saleKeys.byItem(variables.event_collection_item_id),
      });
      queryClient.invalidateQueries({ queryKey: ["event-collections"] });
      queryClient.invalidateQueries({ queryKey: ["event-collection-items"] });
    },
  });
};

export const useUpdateEventCollectionSale = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: EventCollectionSaleUpdateData & { id: number | string }) =>
      eventCollectionSalesApi.update(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: saleKeys.lists() });
      queryClient.invalidateQueries({ queryKey: saleKeys.detail(variables.id!) });
      queryClient.invalidateQueries({ queryKey: ["event-collections"] });
      queryClient.invalidateQueries({ queryKey: ["event-collection-items"] });
    },
  });
};

export const useDeleteEventCollectionSale = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => eventCollectionSalesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: saleKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ["event-collections"] });
      queryClient.invalidateQueries({ queryKey: ["event-collection-items"] });
    },
  });
};
