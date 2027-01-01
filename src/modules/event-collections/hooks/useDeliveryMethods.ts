import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { deliveryMethodsApi } from "../api-client/delivery-methods";
import type { DeliveryMethodFilters } from "../types/delivery";
import { deliveryKeys } from "../types/delivery-keys";

/** Un recaudo ofrece unas pocas; ninguna iglesia llega a cien. */
const MAX_METHODS = 100;

export const useDeliveryMethods = (filters: DeliveryMethodFilters) =>
  useQuery({ queryKey: deliveryKeys.list(filters), queryFn: () => deliveryMethodsApi.index(filters), placeholderData: keepPreviousData });

export function useChurchDeliveryMethods(churchId?: number) {
  const filters = { church_id: churchId, per_page: MAX_METHODS };
  return useQuery({
    enabled: churchId !== undefined,
    // Se pueden crear en otra pestaña con el recaudo a medio llenar.
    refetchOnWindowFocus: "always",
    queryKey: deliveryKeys.list(filters),
    queryFn: () => deliveryMethodsApi.index(filters),
    select: ({ data }) => data,
  });
}

export const useDeliveryMethod = (id: string) =>
  useQuery({ queryKey: deliveryKeys.detail(id), queryFn: () => deliveryMethodsApi.get(id), select: ({ data }) => data });
