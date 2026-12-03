import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  TaskTagCreateData,
  TaskTagResource,
  TaskTagUpdateData,
} from "../types";
import { taskTagKeys } from "../types/task-keys";
import { taskTagsApi } from "../api-client/task-tags";
import { ApiError } from "@/types/Api";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useTaskTagsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const createTaskTag = useMutation<TaskTagResource, ApiError, TaskTagCreateData>({
    mutationFn: (data) => taskTagsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskTagKeys.lists() });
      toast.success(t("tasks.feedback.tag_created"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.tag_create_error"), {
        position: "top-right",
      });
    },
  });

  const updateTaskTag = useMutation<
    TaskTagResource,
    ApiError,
    { id: string | number; data: TaskTagUpdateData }
  >({
    mutationFn: ({ id, data }) => taskTagsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskTagKeys.lists() });
      toast.success(t("tasks.feedback.tag_updated"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.tag_update_error"), {
        position: "top-right",
      });
    },
  });

  const deleteTaskTag = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => taskTagsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskTagKeys.lists() });
      toast.success(t("tasks.feedback.tag_deleted"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.tag_delete_error"), {
        position: "top-right",
      });
    },
  });

  return {
    createTaskTag,
    updateTaskTag,
    deleteTaskTag,
  };
};

