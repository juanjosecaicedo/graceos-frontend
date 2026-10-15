import { lessonsApi } from "@/modules/schools-training/api-client/lessons";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { CourseLessonsCollection, CourseLessonFilters } from "../types";
import { ApiError } from "@/types/Api";

export const useLessons = (
  filters: CourseLessonFilters,
  options?: Omit<UseQueryOptions<CourseLessonsCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['course-lessons', 'index', filters],
    queryFn: () => lessonsApi.index(filters),
    meta: {
      tags: ['course-lessons'],
      errorMessage: 'Error al obtener las lecciones',
    },
    ...options,
  })
}
