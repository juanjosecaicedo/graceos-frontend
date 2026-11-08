import { progressApi } from "@/modules/schools-training/api-client/progress";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { CourseLessonProgressCollection, CourseLessonProgressFilters } from "../types";
import { ApiError } from "@/types/Api";

export const useLessonProgressList = (
  filters: CourseLessonProgressFilters,
  options?: Omit<UseQueryOptions<CourseLessonProgressCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["course-lesson-progress", "index", filters],
    queryFn: () => progressApi.index(filters),
    ...options,
  });
};

