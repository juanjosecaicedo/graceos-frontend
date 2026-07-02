import { useMutation, useQueryClient } from "@tanstack/react-query";
import { newsApi } from "@/modules/news/api-client/news";
import { ApiError } from "@/types/Api";
import { NewsResource, NewsCollection } from "@/modules/news/types";
import { NewsFormData } from "@/modules/news/validations";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = { previousLists: unknown };
type MutateContext = { previousLists: unknown; id: string | number };

export const useNewsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: NewsResource }, ApiError, NewsFormData, CreateContext>({
    mutationFn: (formData) =>
      newsApi.create({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        status: formData.status,
        published_at: formData.published_at ?? null,
        file_id: formData.file_id ?? null,
        church_id: formData.church_id ?? null,
        notification_recipients: formData.notification_recipients,
      }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["news"] });
      const previousLists = queryClient.getQueryData<NewsCollection>(["news", "index"]);
      return { previousLists };
    },
    onError: (error, _vars, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["news", "index"], context.previousLists);
      }
      toast.error(t("news.messages.create_error"), { description: error.message, position: "top-right" });
    },
    onSuccess: (_data, formData) => {
      toast.success(t("news.messages.create_success"), {
        description: formData.title,
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const update = useMutation<
    { data: NewsResource },
    ApiError,
    Partial<NewsFormData> & { id: string | number },
    MutateContext
  >({
    mutationFn: ({ id, ...formData }) =>
      newsApi.update(id, {
        title: formData.title,
        content: formData.content,
        category: formData.category,
        status: formData.status,
        published_at: formData.published_at ?? null,
        file_id: formData.file_id ?? null,
        church_id: formData.church_id ?? null,
        notification_recipients: formData.notification_recipients,
      }),
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: ["news"] });
      const previousLists = queryClient.getQueryData<NewsCollection>(["news", "index"]);
      return { previousLists, id };
    },
    onError: (error, _vars, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["news", "index"], context.previousLists);
      }
      toast.error(t("news.messages.update_error"), { description: error.message, position: "top-right" });
    },
    onSuccess: (_data, formData) => {
      toast.success(t("news.messages.update_success"), {
        description: formData.title,
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number, MutateContext>({
    mutationFn: (id) => newsApi.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["news"] });
      const previousLists = queryClient.getQueryData<NewsCollection>(["news", "index"]);
      queryClient.setQueriesData(
        { queryKey: ["news", "index"], exact: false },
        (oldData: NewsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter((item: NewsResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        }
      );
      return { previousLists, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["news", "index"], context.previousLists);
      }
      toast.error(t("news.messages.delete_error"), { description: error.message, position: "top-right" });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["news", id] });
      toast.success(t("news.messages.delete_success"), { position: "top-right" });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const publish = useMutation<{ data: NewsResource }, ApiError, string | number>({
    mutationFn: (id) => newsApi.publish(id),
    onError: (error) => {
      toast.error(t("news.messages.publish_error"), { description: error.message, position: "top-right" });
    },
    onSuccess: () => {
      toast.success(t("news.messages.publish_success"), { position: "top-right" });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const unpublish = useMutation<{ data: NewsResource }, ApiError, string | number>({
    mutationFn: (id) => newsApi.unpublish(id),
    onError: (error) => {
      toast.error(t("news.messages.unpublish_error"), { description: error.message, position: "top-right" });
    },
    onSuccess: () => {
      toast.success(t("news.messages.unpublish_success"), { position: "top-right" });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const archive = useMutation<{ data: NewsResource }, ApiError, string | number>({
    mutationFn: (id) => newsApi.archive(id),
    onError: (error) => {
      toast.error(t("news.messages.archive_error"), { description: error.message, position: "top-right" });
    },
    onSuccess: () => {
      toast.success(t("news.messages.archive_success"), { position: "top-right" });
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
