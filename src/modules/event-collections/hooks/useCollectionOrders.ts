import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { notifyError } from "@/modules/sermons/utils/errors";
import type { ApiError } from "@/types/Api";
import { collectionOrdersApi as api } from "../api-client/orders";
import { collectionKeys } from "../types/event-collection-keys";
import type { FulfillData, OrderFilters } from "../types/orders";
import { useRefreshCollection } from "./useRefreshCollection";

/** Llegan desde la app mientras la pantalla está abierta. */
const REFRESH_MS = 60_000;

export const useCollectionOrders = (collectionId: string, filters: OrderFilters) =>
  useQuery({
    queryKey: collectionKeys.orders(collectionId, filters),
    queryFn: () => api.list(collectionId, filters),
    placeholderData: keepPreviousData,
    refetchInterval: REFRESH_MS,
    staleTime: 15_000,
  });

/** Sin reintentos: repetir la entrega la cobraría dos veces. */
export function useOrderMutations(collectionId: string) {
  const { t } = useTranslation();
  const refresh = useRefreshCollection();
  const options = {
    retry: false,
    onError: (error: ApiError) => notifyError(t("eventCollections.messages.error"), error),
    onSettled: () => void refresh(collectionId),
  };

  const fulfill = useMutation<unknown, ApiError, { id: string; data: FulfillData }>({
    ...options,
    mutationFn: ({ id, data }) => api.fulfill(id, data),
    onSuccess: () => toast.success(t("eventCollections.messages.order_fulfilled")),
  });

  const cancel = useMutation<unknown, ApiError, string>({
    ...options,
    mutationFn: (id) => api.cancel(id),
    onSuccess: () => toast.success(t("eventCollections.messages.order_cancelled")),
  });

  return { fulfill, cancel };
}
