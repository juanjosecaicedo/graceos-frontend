import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { wordSearchLevelsApi } from "../api-client/levels";
import { wordSearchWorldsApi } from "../api-client/worlds";
import { CreateWordSearchLevelData, WordSearchLevelData, WordSearchLevelResource, wordSearchKeys } from "../types";

export const useWordSearchLevelMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: wordSearchKeys.all });

  const create = useMutation<{ data: WordSearchLevelResource }, ApiError, CreateWordSearchLevelData>({
    mutationFn: (data) => wordSearchLevelsApi.create(data),
    onError: (e) => toast.error(t("word_search.messages.level_create_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("word_search.messages.level_create_success")); invalidate(); },
  });

  const update = useMutation<{ data: WordSearchLevelResource }, ApiError, { id: string | number } & WordSearchLevelData>({
    mutationFn: ({ id, ...data }) => wordSearchLevelsApi.update(id, data),
    onError: (e) => toast.error(t("word_search.messages.level_update_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("word_search.messages.level_update_success")); invalidate(); },
  });

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => wordSearchLevelsApi.delete(id),
    onError: (e) => toast.error(t("word_search.messages.level_delete_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("word_search.messages.level_delete_success")); invalidate(); },
  });

  const reorder = useMutation<void, ApiError, { worldId: string | number; ids: number[] }>({
    mutationFn: ({ worldId, ids }) => wordSearchWorldsApi.reorderLevels(worldId, ids),
    onError: (e) => toast.error(t("word_search.messages.reorder_error"), { description: e.message }),
    onSettled: invalidate,
  });

  return { create, update, destroy, reorder };
};
