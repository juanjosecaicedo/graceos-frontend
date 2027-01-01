import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { useRemoveFromLists } from "@/modules/sermons/hooks/useRemoveFromLists";
import { notifyError } from "@/modules/sermons/utils/errors";
import type { ApiError } from "@/types/Api";
import { deliveryMethodsApi as api } from "../api-client/delivery-methods";
import type { DeliveryMethodData } from "../types/delivery";
import { deliveryKeys } from "../types/delivery-keys";

export function useDeliveryMutations() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const removeFromLists = useRemoveFromLists();

  const onSuccess = (message: string) => () => {
    toast.success(t(message));
    void queryClient.invalidateQueries({ queryKey: deliveryKeys.all });
  };
  const onError = (error: ApiError) => notifyError(t("eventCollections.messages.error"), error);

  const save = useMutation<unknown, ApiError, { id?: string; data: DeliveryMethodData }>({
    mutationFn: ({ id, data }) => (id ? api.update(id, data) : api.create(data)),
    retry: false,
    onSuccess: onSuccess("eventCollections.messages.delivery_saved"),
    onError,
  });

  const destroy = useMutation<void, ApiError, string, () => void>({
    mutationFn: (id) => api.delete(id),
    onMutate: (id) => removeFromLists(deliveryKeys.lists(), id),
    onSuccess: onSuccess("eventCollections.messages.delivery_deleted"),
    onError: (error, _id, restore) => {
      restore?.();
      onError(error);
    },
  });

  return { save, destroy };
}
