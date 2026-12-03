import { coursesApi } from "@/modules/schools-training/api-client/courses";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { CreateCourseData, UpdateCourseData } from "../types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useCoursesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation({
    mutationFn: (data: CreateCourseData) => coursesApi.create(data),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.course_create_error"), {
        description: error.message,
      });
    },
    onSuccess: (_res, newItem) => {
      toast.success(t("schools-training.messages.course_create_success"), {
        description: t("schools-training.messages.name_desc", { name: newItem.name }),
      });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });

  const update = useMutation({
    mutationFn: ({ id, ...data }: UpdateCourseData) => coursesApi.update(id, data),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.course_update_error"), {
        description: error.message,
      });
    },
    onSuccess: (_res, newItem) => {
      toast.success(t("schools-training.messages.course_update_success"), {
        description: t("schools-training.messages.name_desc", { name: newItem.name ?? "" }),
      });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });

  const destroy = useMutation({
    mutationFn: (id: number | string) => coursesApi.delete(id),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.course_delete_error"), {
        description: error.message,
      });
    },
    onSuccess: () => {
      toast.success(t("schools-training.messages.course_delete_success"));
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
