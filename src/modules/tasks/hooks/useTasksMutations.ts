import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  TaskCreateData,
  TaskReorderData,
  TaskResource,
  TaskUpdateData,
} from "../types";
import { taskKeys } from "../types/task-keys";
import { tasksApi } from "../api-client/tasks";
import { ApiError } from "@/types/Api";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { useTaskTagsMutations } from "./useTaskTagsMutations";

export const useTasksMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const tagMutations = useTaskTagsMutations();

  const createTask = useMutation<TaskResource, ApiError, TaskCreateData>({
    mutationFn: (data) => tasksApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success(t("tasks.feedback.task_created"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.create_error"), {
        position: "top-right",
      });
    },
  });

  const updateTask = useMutation<
    TaskResource,
    ApiError,
    { id: string | number; data: TaskUpdateData }
  >({
    mutationFn: ({ id, data }) => tasksApi.update(id, data),
    onSuccess: (_updated, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(variables.id) });
      toast.success(t("tasks.feedback.task_updated"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.update_error"), {
        position: "top-right",
      });
    },
  });

  const deleteTask = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => tasksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success(t("tasks.feedback.task_deleted"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.delete_error"), {
        position: "top-right",
      });
    },
  });

  const reorderTask = useMutation<
    TaskResource,
    ApiError,
    { id: string | number; data: TaskReorderData }
  >({
    mutationFn: ({ id, data }) => tasksApi.reorder(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.error(error.message || t("tasks.feedback.reorder_error"), {
        position: "top-right",
      });
    },
  });

  return {
    createTask,
    updateTask,
    deleteTask,
    reorderTask,
    ...tagMutations,
  };
};
