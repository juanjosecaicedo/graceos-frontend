import { lessonsApi } from "@/modules/schools-training/api-client/lessons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { CreateLessonData, UpdateLessonData } from "../types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useLessonsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation({
    mutationFn: (data: CreateLessonData) => lessonsApi.create(data),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.lesson_create_error"), {
        description: error.message,
      });
    },
    onSuccess: (_res, newItem) => {
      toast.success(t("schools-training.messages.lesson_create_success"), {
        description: t("schools-training.messages.name_desc", { name: newItem.name }),
      });
      queryClient.invalidateQueries({ queryKey: ["course-lessons"] });
    },
  });

  const update = useMutation({
    mutationFn: ({ id, ...data }: UpdateLessonData) => lessonsApi.update(id, data),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.lesson_update_error"), {
        description: error.message,
      });
    },
    onSuccess: (_res, newItem) => {
      toast.success(t("schools-training.messages.lesson_update_success"), {
        description: t("schools-training.messages.name_desc", { name: newItem.name ?? "" }),
      });
      queryClient.invalidateQueries({ queryKey: ["course-lessons"] });
    },
  });

  const destroy = useMutation({
    mutationFn: (id: number | string) => lessonsApi.delete(id),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.lesson_delete_error"), {
        description: error.message,
      });
    },
    onSuccess: () => {
      toast.success(t("schools-training.messages.lesson_delete_success"));
      queryClient.invalidateQueries({ queryKey: ["course-lessons"] });
    },
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
