import { CourseAssessmentFilters } from "./assessments";
import { LessonCommentFilters } from "./lesson-comments";

export const assessmentKeys = {
  all: ["course-assessments"] as const,
  lists: () => ["course-assessments", "lists"] as const,
  list: (filters: CourseAssessmentFilters) => ["course-assessments", "lists", filters] as const,
  details: () => ["course-assessments", "detail"] as const,
  detail: (id: string | number) => ["course-assessments", "detail", id] as const,
  statistics: () => ["course-assessments", "statistics"] as const,
  results: (id: string | number) => ["course-assessments", "statistics", id] as const,
};

export const lessonCommentKeys = {
  all: ["course-lesson-comments"] as const,
  lists: () => ["course-lesson-comments", "lists"] as const,
  list: (filters: LessonCommentFilters) => ["course-lesson-comments", "lists", filters] as const,
};
