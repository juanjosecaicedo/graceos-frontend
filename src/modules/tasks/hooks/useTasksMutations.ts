import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  TaskCreateData,
  TaskReorderData,
  TaskResource,
  TasksCollection,
  TaskTagCreateData,
  TaskTagResource,
  TaskTagUpdateData,
  TaskUpdateData,
} from "../types";
import { taskKeys, taskTagKeys } from "../types/task-keys";
import { tasksApi } from "../api-client/tasks";
import { taskTagsApi } from "../api-client/task-tags";
import { ApiError } from "@/types/Api";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

interface ReorderContext {
  previousTasks?: [unknown, TasksCollection | undefined][];
}

export const useTasksMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const createTask = useMutation<TaskResource, ApiError, TaskCreateData>({
    mutationFn: (data: TaskCreateData) => tasksApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success(t("tasks.feedback.task_created") || "Tarea creada exitosamente", {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.create_error") || "Error al crear la tarea", {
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
      toast.success(t("tasks.feedback.task_updated") || "Tarea actualizada exitosamente", {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.update_error") || "Error al actualizar la tarea", {
        position: "top-right",
      });
    },
  });

  const reorderTask = useMutation<
    TaskResource,
    ApiError,
    { id: string | number; data: TaskReorderData },
    ReorderContext
  >({
    mutationFn: ({ id, data }) => tasksApi.reorder(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() });

      // Snapshot previous task queries
      const queryCache = queryClient.getQueryCache();
      const taskQueries = queryCache.findAll({ queryKey: taskKeys.lists() });
      const previousTasks: [unknown, TasksCollection | undefined][] = taskQueries.map((q) => [
        q.queryKey,
        queryClient.getQueryData<TasksCollection>(q.queryKey),
      ]);

      // Optimistically update every cached tasks list
      taskQueries.forEach((q) => {
        const oldData = queryClient.getQueryData<TasksCollection>(q.queryKey);
        if (oldData?.data) {
          const updatedList = oldData.data.map((task) => {
            if (String(task.id) === String(id)) {
              return {
                ...task,
                attributes: {
                  ...task.attributes,
                  status: data.status,
                  order: data.order,
                },
              };
            }
            return task;
          });
          queryClient.setQueryData<TasksCollection>(q.queryKey, {
            ...oldData,
            data: updatedList,
          });
        }
      });

      return { previousTasks };
    },
    onError: (_err, _vars, context) => {
      // Rollback on error
      if (context?.previousTasks) {
        context.previousTasks.forEach(([key, oldData]) => {
          queryClient.setQueryData(key as any, oldData);
        });
      }
      toast.error(t("tasks.feedback.reorder_error") || "No se pudo actualizar la posición", {
        position: "top-right",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });

  const deleteTask = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => tasksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success(t("tasks.feedback.task_deleted") || "Tarea eliminada exitosamente", {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.delete_error") || "Error al eliminar la tarea", {
        position: "top-right",
      });
    },
  });

  // Task Tags mutations
  const createTaskTag = useMutation<TaskTagResource, ApiError, TaskTagCreateData>({
    mutationFn: (data: TaskTagCreateData) => taskTagsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskTagKeys.lists() });
      toast.success(t("tasks.feedback.tag_created") || "Categoría creada exitosamente", {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.tag_create_error") || "Error al crear la categoría", {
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
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success(t("tasks.feedback.tag_updated") || "Categoría actualizada exitosamente", {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.tag_update_error") || "Error al actualizar la categoría", {
        position: "top-right",
      });
    },
  });

  const deleteTaskTag = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => taskTagsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskTagKeys.lists() });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success(t("tasks.feedback.tag_deleted") || "Categoría eliminada exitosamente", {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(error.message || t("tasks.feedback.tag_delete_error") || "Error al eliminar la categoría", {
        position: "top-right",
      });
    },
  });

  return {
    createTask,
    updateTask,
    reorderTask,
    deleteTask,
    createTaskTag,
    updateTaskTag,
    deleteTaskTag,
  };
};
