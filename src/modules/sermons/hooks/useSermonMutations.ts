import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import type { ApiError } from "@/types/Api";
import { sermonsApi } from "../api-client/sermons";
import type { CreateSermonData, SermonResource, UpdateSermonData } from "../types";
import { seriesKeys, sermonKeys } from "../types/sermon-keys";
import { notifyError } from "../utils/errors";
import { useRemoveFromLists } from "./useRemoveFromLists";

type Saved = { data: SermonResource };

export function useSermonMutations() {
  const queryClient = useQueryClient();
  const removeFromLists = useRemoveFromLists();
  const { t } = useTranslation();

  // Las series muestran cuántas prédicas tienen.
  const refreshLists = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: sermonKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: seriesKeys.lists() }),
  ]);
  const onSaved = ({ data }: Saved) => {
    queryClient.setQueryData(sermonKeys.detail(data.id), { data });
    toast.success(t(data.attributes.is_published ? "sermons.messages.published" : "sermons.messages.draft_saved", { title: data.attributes.title }));
    void refreshLists();
  };

  const create = useMutation<Saved, ApiError, CreateSermonData>({
    mutationFn: (data) => sermonsApi.create(data),
    retry: false, // repetir el POST podría duplicar el registro
    onSuccess: onSaved,
    onError: (error) => notifyError(t("sermons.messages.save_error"), error),
  });

  const update = useMutation<Saved, ApiError, { id: string; data: UpdateSermonData }>({
    mutationFn: ({ id, data }) => sermonsApi.update(id, data),
    onSuccess: onSaved,
    onError: (error) => notifyError(t("sermons.messages.save_error"), error),
  });

  const destroy = useMutation<void, ApiError, string, () => void>({
    mutationFn: (id) => sermonsApi.delete(id),
    onMutate: (id) => removeFromLists(sermonKeys.lists(), id),
    onSuccess: () => {
      toast.success(t("sermons.messages.delete_success"));
      void refreshLists();
    },
    onError: (error, _id, restore) => {
      restore?.();
      notifyError(t("sermons.messages.delete_error"), error);
    },
  });

  return { create, update, destroy };
}
