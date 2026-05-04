import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CreateEventCollectionInput, UpdateEventCollectionInput, EventCollectionQueryInput } from "../validations/eventCollectionValidation";
import { eventCollectionsApi } from "../api-client/event-collections";

export const useEventCollections = (params: Partial<EventCollectionQueryInput> = {}) => {
  return useQuery({
    queryKey: ["eventCollections", params],
    queryFn: () => eventCollectionsApi.index(params as any),
  });
};

export const useEventCollection = (id: number) => {
  return useQuery({
    queryKey: ["eventCollections", id],
    queryFn: () => eventCollectionsApi.get(id),
    enabled: !!id,
  });
};

export const useCreateEventCollection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateEventCollectionInput) => eventCollectionsApi.create(data as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["eventCollections"] });
    },
  });
};

export const useUpdateEventCollection = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateEventCollectionInput) => eventCollectionsApi.patch(id, data as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["eventCollections"] });
      queryClient.invalidateQueries({ queryKey: ["eventCollections", id] });
    },
  });
};

export const useEventCollectionFinancials = (id: number) => {
  return useQuery({
    queryKey: ["eventCollections", id, "financials"],
    queryFn: () => eventCollectionsApi.getFinancials(id),
    enabled: !!id,
  });
};

export const useRecordPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => eventCollectionsApi.recordPayment(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["eventCollections", variables.eventCollectionId] });
      queryClient.invalidateQueries({ queryKey: ["eventCollections", variables.eventCollectionId, "financials"] });
    },
  });
};

export const useAddItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => eventCollectionsApi.addItem(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["eventCollections", variables.eventCollectionId, "financials"] });
    },
  });
};

export const useRecordSale = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => eventCollectionsApi.recordSale(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["eventCollections", variables.eventCollectionId, "financials"] });
    },
  });
};
