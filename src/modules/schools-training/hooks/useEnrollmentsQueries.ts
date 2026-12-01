import { enrollmentsApi } from "@/modules/schools-training/api-client/enrollments";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { CourseEnrollmentsCollection, CourseEnrollmentFilters, CourseEnrollmentResource } from "../types";
import { ApiError } from "@/types/Api";

export const useEnrollments = (
  filters: CourseEnrollmentFilters,
  options?: Omit<UseQueryOptions<CourseEnrollmentsCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["course-enrollments", "index", filters],
    queryFn: () => enrollmentsApi.index(filters),
    ...options,
  });
};

export const useEnrollment = (
  id: string | number,
  options?: Omit<UseQueryOptions<CourseEnrollmentResource, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["course-enrollments", String(id)],
    queryFn: () => enrollmentsApi.getById(id),
    enabled: Boolean(id),
    ...options,
  });
};
