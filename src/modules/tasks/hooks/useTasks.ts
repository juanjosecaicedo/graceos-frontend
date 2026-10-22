import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import {
  TaskFilters,
  TaskResource,
  TasksCollection,
  TaskTagFilters,
  TaskTagsCollection,
} from "../types";
import { taskKeys, taskTagKeys } from "../types/task-keys";
import { tasksApi } from "../api-client/tasks";
import { taskTagsApi } from "../api-client/task-tags";
import { ApiError } from "@/types/Api";

export const useTasks = (
  filters?: TaskFilters,
  options?: Omit<UseQueryOptions<TasksCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: () => tasksApi.index(filters ?? {}),
    ...options,
  });
};

export const useTask = (
  id: string | number,
  options?: Omit<UseQueryOptions<TaskResource, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: () => tasksApi.get(id),
    enabled: !!id,
    ...options,
  });
};

export const useTaskTags = (
  filters?: TaskTagFilters,
  options?: Omit<UseQueryOptions<TaskTagsCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: taskTagKeys.list(filters),
    queryFn: () => taskTagsApi.index(filters ?? {}),
    ...options,
  });
};
