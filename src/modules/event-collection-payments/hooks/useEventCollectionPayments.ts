import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  EventCollectionPaymentFilters,
  EventCollectionPaymentCreateData,
  EventCollectionPaymentUpdateData,
} from "@/modules/event-collection-payments/types";
import { eventCollectionPaymentsApi } from "../api-client/event-collection-payments";

const paymentKeys = {
  all: ["event-collection-payments"] as const,
  lists: () => [...paymentKeys.all, "list"] as const,
  list: (filters: EventCollectionPaymentFilters) => [...paymentKeys.lists(), filters] as const,
  details: () => [...paymentKeys.all, "detail"] as const,
  detail: (id: number | string) => [...paymentKeys.details(), id] as const,
  byCollection: (collectionId: number) =>
    [...paymentKeys.lists(), { event_collection_id: collectionId }] as const,
};

export const useEventCollectionPayments = (filters: EventCollectionPaymentFilters = {}) => {
  return useQuery({
    queryKey: paymentKeys.list(filters),
    queryFn: () => eventCollectionPaymentsApi.index(filters),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
};

export const useEventCollectionPayment = (id: number) => {
  return useQuery({
    queryKey: paymentKeys.detail(id),
    queryFn: () => eventCollectionPaymentsApi.get(id),
    enabled: !!id,
  });
};

export const useCreateEventCollectionPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: EventCollectionPaymentCreateData) =>
      eventCollectionPaymentsApi.create(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: paymentKeys.byCollection(variables.event_collection_id),
      });
      queryClient.invalidateQueries({ queryKey: ["event-collections"] });
    },
  });
};

export const useUpdateEventCollectionPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: EventCollectionPaymentUpdateData & { id: number | string }) =>
      eventCollectionPaymentsApi.update(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: paymentKeys.detail(variables.id!) });
      queryClient.invalidateQueries({ queryKey: ["event-collections"] });
    },
  });
};

export const useDeleteEventCollectionPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => eventCollectionPaymentsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ["event-collections"] });
    },
  });
};
