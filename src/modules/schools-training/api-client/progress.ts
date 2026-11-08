import { CrudApi } from "@/lib/api/CrudApi";
import {
  CourseLessonProgressResource,
  CourseLessonProgressCollection,
  CourseLessonProgressFilters,
  CreateLessonProgressData,
  UpdateLessonProgressData,
} from "../types";

class ProgressApi extends CrudApi<
  { message: string; course_lesson_progress?: CourseLessonProgressResource; data?: CourseLessonProgressResource },
  CourseLessonProgressCollection,
  CourseLessonProgressFilters,
  CreateLessonProgressData,
  UpdateLessonProgressData
> {
  constructor() {
    super("/api/", "course-lesson-progress");
  }
}

export const progressApi = new ProgressApi();

