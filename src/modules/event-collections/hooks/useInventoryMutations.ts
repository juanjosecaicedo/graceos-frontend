import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { useRemoveFromLists } from "@/modules/sermons/hooks/useRemoveFromLists";
import { notifyError } from "@/modules/sermons/utils/errors";
import type { ApiError } from "@/types/Api";
import { eventCollectionsApi } from "../api-client/event-collections";
import { collectionItemsApi } from "../api-client/items";
import { collectionKeys } from "../types/event-collection-keys";
import type { ItemData, MovementData } from "../types/inventory";
import { useRefreshCollection } from "./useRefreshCollection";

/** Productos y unidades de un recaudo. */
export function useInventoryMutations(collectionId: string) {
  const { t } = useTranslation();
  const refresh = useRefreshCollection();
  const removeFromLists = useRemoveFromLists();

  const onSuccess = (message: string) => () => {
    toast.success(t(message));
    void refresh(collectionId);
  };
  const onError = (error: ApiError) => notifyError(t("eventCollections.messages.error"), error);

  const save = useMutation<unknown, ApiError, { id?: string; data: ItemData }>({
    mutationFn: ({ id, data }) => (id ? collectionItemsApi.update(id, data) : collectionItemsApi.create(data)),
    retry: false,
    onSuccess: onSuccess("eventCollections.messages.item_saved"),
    onError,
  });

  const destroy = useMutation<void, ApiError, string, () => void>({
    mutationFn: (id) => collectionItemsApi.delete(id),
    onMutate: (id) => removeFromLists(collectionKeys.items(collectionId), id),
    onSuccess: onSuccess("eventCollections.messages.item_deleted"),
    onError: (error, _id, restore) => {
      restore?.();
      onError(error);
    },
  });

  const move = useMutation<unknown, ApiError, MovementData>({
    mutationFn: (data) => eventCollectionsApi.addMovement(collectionId, data),
    retry: false,
    onSuccess: onSuccess("eventCollections.messages.stock_saved"),
    onError,
  });

  return { save, destroy, move };
}
