import { TaskFilters, TaskTagFilters } from "./index";

export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => ['tasks', 'lists'] as const,
  list: (filters?: TaskFilters) => ['tasks', 'lists', filters] as const,
  details: () => ['tasks', 'detail'] as const,
  detail: (id: string | number) => ['tasks', 'detail', id] as const,
};

export const taskTagKeys = {
  all: ['task-tags'] as const,
  lists: () => ['task-tags', 'lists'] as const,
  list: (filters?: TaskTagFilters) => ['task-tags', 'lists', filters] as const,
  details: () => ['task-tags', 'detail'] as const,
  detail: (id: string | number) => ['task-tags', 'detail', id] as const,
};
