import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import type { ApiError } from "@/types/Api";
import { seriesApi } from "../api-client/series";
import type { CreateSeriesData, SeriesResource, UpdateSeriesData } from "../types/series";
import { seriesKeys, sermonKeys } from "../types/sermon-keys";
import { notifyError } from "../utils/errors";
import { useRemoveFromLists } from "./useRemoveFromLists";

type Saved = { data: SeriesResource };

export function useSeriesMutations() {
  const queryClient = useQueryClient();
  const removeFromLists = useRemoveFromLists();
  const { t } = useTranslation();

  // Las prédicas muestran el nombre de su serie.
  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: seriesKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: sermonKeys.all }),
  ]);

  const create = useMutation<Saved, ApiError, CreateSeriesData>({
    mutationFn: (data) => seriesApi.create(data),
    retry: false, // repetir el POST podría duplicar el registro
    onSuccess: () => void refresh(),
    onError: (error) => notifyError(t("sermons.series.messages.save_error"), error),
  });

  const update = useMutation<Saved, ApiError, { id: string; data: UpdateSeriesData }>({
    mutationFn: ({ id, data }) => seriesApi.update(id, data),
    onSuccess: ({ data }) => {
      queryClient.setQueryData(seriesKeys.detail(data.id), { data });
      void refresh();
    },
    onError: (error) => notifyError(t("sermons.series.messages.save_error"), error),
  });

  const destroy = useMutation<void, ApiError, string, () => void>({
    mutationFn: (id) => seriesApi.delete(id),
    onMutate: (id) => removeFromLists(seriesKeys.lists(), id),
    onSuccess: () => {
      toast.success(t("sermons.series.messages.delete_success"));
      void refresh();
    },
    onError: (error, _id, restore) => {
      restore?.();
      notifyError(t("sermons.series.messages.delete_error"), error);
    },
  });

  return { create, update, destroy };
}
