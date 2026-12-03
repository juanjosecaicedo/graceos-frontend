import { progressApi } from "@/modules/schools-training/api-client/progress";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { CreateLessonProgressData, UpdateLessonProgressData } from "../types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useProgressMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation({
    mutationFn: (data: CreateLessonProgressData) => progressApi.create(data),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.progress_save_error"), {
        description: error.message,
      });
    },
    onSuccess: () => {
      toast.success(t("schools-training.messages.progress_save_success"));
      queryClient.invalidateQueries({ queryKey: ["course-lesson-progress"] });
      queryClient.invalidateQueries({ queryKey: ["course-enrollments"] });
    },
  });

  const update = useMutation({
    mutationFn: ({ id, ...data }: UpdateLessonProgressData) => progressApi.update(id, data),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.progress_save_error"), {
        description: error.message,
      });
    },
    onSuccess: () => {
      toast.success(t("schools-training.messages.progress_save_success"));
      queryClient.invalidateQueries({ queryKey: ["course-lesson-progress"] });
      queryClient.invalidateQueries({ queryKey: ["course-enrollments"] });
    },
  });

  const destroy = useMutation({
    mutationFn: (id: number | string) => progressApi.delete(id),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.progress_delete_error"), {
        description: error.message,
      });
    },
    onSuccess: () => {
      toast.success(t("schools-training.messages.progress_delete_success"));
      queryClient.invalidateQueries({ queryKey: ["course-lesson-progress"] });
      queryClient.invalidateQueries({ queryKey: ["course-enrollments"] });
    },
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};

