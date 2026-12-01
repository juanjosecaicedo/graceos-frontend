import { lessonsApi } from "@/modules/schools-training/api-client/lessons";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { CourseLessonsCollection, CourseLessonFilters, CourseLessonResource } from "../types";
import { ApiError } from "@/types/Api";

export const useLessons = (
  filters: CourseLessonFilters,
  options?: Omit<UseQueryOptions<CourseLessonsCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["course-lessons", "index", filters],
    queryFn: () => lessonsApi.index(filters),
    ...options,
  });
};

export const useLesson = (
  id: string | number,
  options?: Omit<UseQueryOptions<CourseLessonResource, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["course-lessons", String(id)],
    queryFn: () => lessonsApi.getById(id),
    enabled: Boolean(id),
    ...options,
  });
};
