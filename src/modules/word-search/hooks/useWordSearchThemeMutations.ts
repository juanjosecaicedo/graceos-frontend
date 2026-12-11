import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { wordSearchThemesApi } from "../api-client/themes";
import { WordSearchThemeData, WordSearchThemeResource, wordSearchKeys } from "../types";

type Themes = { data: WordSearchThemeResource[] };

export const useWordSearchThemeMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: wordSearchKeys.all });

  const create = useMutation<{ data: WordSearchThemeResource }, ApiError, WordSearchThemeData>({
    mutationFn: (data) => wordSearchThemesApi.create(data),
    onError: (e) => toast.error(t("word_search.messages.theme_create_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("word_search.messages.theme_create_success")); invalidate(); },
  });

  const update = useMutation<{ data: WordSearchThemeResource }, ApiError, { id: string | number } & WordSearchThemeData>({
    mutationFn: ({ id, ...data }) => wordSearchThemesApi.update(id, data),
    onError: (e) => toast.error(t("word_search.messages.theme_update_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("word_search.messages.theme_update_success")); invalidate(); },
  });

  const destroy = useMutation<void, ApiError, string | number, { previous?: Themes }>({
    mutationFn: (id) => wordSearchThemesApi.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: wordSearchKeys.themes() });
      const previous = queryClient.getQueryData<Themes>(wordSearchKeys.themes());
      queryClient.setQueryData<Themes>(wordSearchKeys.themes(), (old) =>
        old ? { data: old.data.filter((item) => item.id !== String(id)) } : old);
      return { previous };
    },
    onError: (e, _id, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(wordSearchKeys.themes(), ctx.previous);
      toast.error(t("word_search.messages.theme_delete_error"), { description: e.message });
    },
    onSuccess: () => { toast.success(t("word_search.messages.theme_delete_success")); invalidate(); },
  });

  return { create, update, destroy };
};
