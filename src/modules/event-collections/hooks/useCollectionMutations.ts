import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { useRemoveFromLists } from "@/modules/sermons/hooks/useRemoveFromLists";
import { notifyError } from "@/modules/sermons/utils/errors";
import type { ApiError } from "@/types/Api";
import { eventCollectionsApi as api } from "../api-client/event-collections";
import type { CollectionData, CollectionResource } from "../types";
import { collectionKeys } from "../types/event-collection-keys";
import { useRefreshCollection } from "./useRefreshCollection";

type Saved = { data: CollectionResource };

export function useCollectionMutations() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const refresh = useRefreshCollection();
  const removeFromLists = useRemoveFromLists();

  const onSaved = (message: string) => ({ data }: Saved) => {
    queryClient.setQueryData(collectionKeys.summary(data.id), { data });
    toast.success(t(message, { name: data.attributes.name }));
    void refresh(data.id);
  };
  const onError = (error: ApiError) => notifyError(t("eventCollections.messages.error"), error);

  const create = useMutation<Saved, ApiError, CollectionData>({
    mutationFn: (data) => api.create(data),
    retry: false,
    onSuccess: onSaved("eventCollections.messages.created"),
    onError,
  });

  const update = useMutation<Saved, ApiError, { id: string; data: CollectionData }>({
    mutationFn: ({ id, data }) => api.update(id, data),
    onSuccess: onSaved("eventCollections.messages.updated"),
    onError,
  });

  const toggle = useMutation<Saved, ApiError, { id: string; close: boolean }>({
    mutationFn: ({ id, close }) => (close ? api.close(id) : api.reopen(id)),
    retry: false,
    onSuccess: (saved, { close }) => {
      onSaved(close ? "eventCollections.messages.closed" : "eventCollections.messages.reopened")(saved);
      // Cerrar registra un ingreso y abrir lo quita.
      void queryClient.invalidateQueries({ queryKey: ["incomes"] });
    },
    onError,
  });

  const destroy = useMutation<void, ApiError, string, () => void>({
    mutationFn: (id) => api.delete(id),
    onMutate: (id) => removeFromLists(collectionKeys.lists(), id),
    onSuccess: () => {
      toast.success(t("eventCollections.messages.deleted"));
      void queryClient.invalidateQueries({ queryKey: collectionKeys.lists() });
    },
    onError: (error, _id, restore) => {
      restore?.();
      onError(error);
    },
  });

  return { create, update, toggle, destroy };
}
