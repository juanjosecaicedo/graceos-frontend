import { useQuery } from "@tanstack/react-query";
import { courseAssessmentsApi } from "../api-client/assessments";
import { assessmentKeys, CourseAssessmentFilters } from "../types";

export const useCourseAssessments = (filters: CourseAssessmentFilters) =>
  useQuery({
    queryKey: assessmentKeys.list(filters),
    queryFn: () => courseAssessmentsApi.index(filters),
    enabled: Boolean(filters.course_id),
  });

export const useCourseAssessment = (id?: string | number) =>
  useQuery({
    queryKey: assessmentKeys.detail(id ?? ""),
    queryFn: () => courseAssessmentsApi.get(id as string | number),
    enabled: Boolean(id),
  });

export const useCourseAssessmentResults = (id?: string | number) =>
  useQuery({
    queryKey: assessmentKeys.results(id ?? ""),
    queryFn: () => courseAssessmentsApi.results(id as string | number),
    enabled: Boolean(id),
  });
