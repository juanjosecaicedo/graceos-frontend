import { useQuery } from "@tanstack/react-query";
import { lessonCommentsApi } from "../api-client/lesson-comments";
import { LessonCommentFilters, lessonCommentKeys } from "../types";

export const useLessonComments = (filters: LessonCommentFilters) =>
  useQuery({
    queryKey: lessonCommentKeys.list(filters),
    queryFn: () => lessonCommentsApi.index(filters),
    enabled: Boolean(filters.course_id),
  });
