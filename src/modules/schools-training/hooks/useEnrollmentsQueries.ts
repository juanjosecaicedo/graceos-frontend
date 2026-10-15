import { enrollmentsApi } from "@/modules/schools-training/api-client/enrollments";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { CourseEnrollmentsCollection, CourseEnrollmentFilters } from "../types";
import { ApiError } from "@/types/Api";

export const useEnrollments = (
  filters: CourseEnrollmentFilters,
  options?: Omit<UseQueryOptions<CourseEnrollmentsCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['course-enrollments', 'index', filters],
    queryFn: () => enrollmentsApi.index(filters),
    meta: {
      tags: ['course-enrollments'],
      errorMessage: 'Error al obtener las inscripciones',
    },
    ...options,
  })
}
