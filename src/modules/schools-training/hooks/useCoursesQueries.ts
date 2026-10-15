import { coursesApi } from "@/modules/schools-training/api-client/courses";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { CoursesCollection, CourseFilters } from "../types";
import { ApiError } from "@/types/Api";

export const useCourses = (
  filters: CourseFilters,
  options?: Omit<UseQueryOptions<CoursesCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['courses', 'index', filters],
    queryFn: () => coursesApi.index(filters),
    meta: {
      tags: ['courses'],
      errorMessage: 'Error al obtener los cursos',
    },
    ...options,
  })
}
