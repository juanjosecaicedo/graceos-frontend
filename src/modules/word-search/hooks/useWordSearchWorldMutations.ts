import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { wordSearchWorldsApi } from "../api-client/worlds";
import { WordSearchWorldData, WordSearchWorldResource, wordSearchKeys } from "../types";

type Worlds = { data: WordSearchWorldResource[] };

export const useWordSearchWorldMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: wordSearchKeys.all });

  const create = useMutation<{ data: WordSearchWorldResource }, ApiError, WordSearchWorldData>({
    mutationFn: (data) => wordSearchWorldsApi.create(data),
    onError: (e) => toast.error(t("word_search.messages.world_create_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("word_search.messages.world_create_success")); invalidate(); },
  });

  const update = useMutation<{ data: WordSearchWorldResource }, ApiError, { id: string | number } & Partial<WordSearchWorldData>>({
    mutationFn: ({ id, ...data }) => wordSearchWorldsApi.update(id, data),
    onError: (e) => toast.error(t("word_search.messages.world_update_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("word_search.messages.world_update_success")); invalidate(); },
  });

  const destroy = useMutation<void, ApiError, string | number, { previous?: Worlds }>({
    mutationFn: (id) => wordSearchWorldsApi.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: wordSearchKeys.worlds() });
      const previous = queryClient.getQueryData<Worlds>(wordSearchKeys.worlds());
      queryClient.setQueryData<Worlds>(wordSearchKeys.worlds(), (old) =>
        old ? { data: old.data.filter((w) => w.id !== String(id)) } : old);
      return { previous };
    },
    onError: (e, _id, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(wordSearchKeys.worlds(), ctx.previous);
      toast.error(t("word_search.messages.world_delete_error"), { description: e.message });
    },
    onSuccess: () => { toast.success(t("word_search.messages.world_delete_success")); invalidate(); },
  });

  const reorder = useMutation<void, ApiError, number[], { previous?: Worlds }>({
    mutationFn: (ids) => wordSearchWorldsApi.reorder(ids),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: wordSearchKeys.worlds() });
      const previous = queryClient.getQueryData<Worlds>(wordSearchKeys.worlds());
      queryClient.setQueryData<Worlds>(wordSearchKeys.worlds(), (old) => old ? {
        data: ids.map((id) => old.data.find((w) => w.id === String(id))).filter((w): w is WordSearchWorldResource => Boolean(w)),
      } : old);
      return { previous };
    },
    onError: (e, _ids, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(wordSearchKeys.worlds(), ctx.previous);
      toast.error(t("word_search.messages.reorder_error"), { description: e.message });
    },
    onSettled: invalidate,
  });

  return { create, update, destroy, reorder };
};
