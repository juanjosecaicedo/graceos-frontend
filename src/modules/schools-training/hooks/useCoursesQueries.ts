import { coursesApi } from "@/modules/schools-training/api-client/courses";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { CoursesCollection, CourseFilters, CourseResource } from "../types";
import { ApiError } from "@/types/Api";

export const useCourses = (
  filters: CourseFilters,
  options?: Omit<UseQueryOptions<CoursesCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["courses", "index", filters],
    queryFn: () => coursesApi.index(filters),
    ...options,
  });
};

export const useCourse = (
  id: string | number,
  options?: Omit<UseQueryOptions<CourseResource, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["courses", String(id)],
    queryFn: () => coursesApi.getById(id),
    enabled: Boolean(id),
    ...options,
  });
};
