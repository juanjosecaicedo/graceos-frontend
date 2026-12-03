import { useMutation, useQueryClient } from "@tanstack/react-query";
import { newsApi } from "@/modules/news/api-client/news";
import { ApiError } from "@/types/Api";
import { NewsResource } from "@/modules/news/types";
import { NewsFormData } from "@/modules/news/validations";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useNewsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: NewsResource }, ApiError, NewsFormData>({
    mutationFn: (formData) => newsApi.create(formData),
    onError: (error) => {
      toast.error(t("news.messages.create_error"), { description: error.message });
    },
    onSuccess: (_data, formData) => {
      toast.success(t("news.messages.create_success"), { description: formData.title });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const update = useMutation<
    { data: NewsResource },
    ApiError,
    Partial<NewsFormData> & { id: string | number }
  >({
    mutationFn: ({ id, ...formData }) => newsApi.update(id, formData),
    onError: (error) => {
      toast.error(t("news.messages.update_error"), { description: error.message });
    },
    onSuccess: (_data, formData) => {
      toast.success(t("news.messages.update_success"), { description: formData.title });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => newsApi.delete(id),
    onError: (error) => {
      toast.error(t("news.messages.delete_error"), { description: error.message });
    },
    onSuccess: () => {
      toast.success(t("news.messages.delete_success"));
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const publish = useMutation<{ data: NewsResource }, ApiError, string | number>({
    mutationFn: (id) => newsApi.publish(id),
    onError: (error) => {
      toast.error(t("news.messages.publish_error"), { description: error.message });
    },
    onSuccess: () => {
      toast.success(t("news.messages.publish_success"));
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const unpublish = useMutation<{ data: NewsResource }, ApiError, string | number>({
    mutationFn: (id) => newsApi.unpublish(id),
    onError: (error) => {
      toast.error(t("news.messages.unpublish_error"), { description: error.message });
    },
    onSuccess: () => {
      toast.success(t("news.messages.unpublish_success"));
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const archive = useMutation<{ data: NewsResource }, ApiError, string | number>({
    mutationFn: (id) => newsApi.archive(id),
    onError: (error) => {
      toast.error(t("news.messages.archive_error"), { description: error.message });
    },
    onSuccess: () => {
      toast.success(t("news.messages.archive_success"));
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  return {
    create,
    update,
    destroy,
    publish,
    unpublish,
    archive,
    isLoading:
      create.isPending ||
      update.isPending ||
      destroy.isPending ||
      publish.isPending ||
      unpublish.isPending ||
      archive.isPending,
  };
};
