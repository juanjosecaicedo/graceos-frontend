import { CrudApi } from "@/lib/api/CrudApi";
import { CourseLessonResource, CourseLessonsCollection, CourseLessonFilters, CreateLessonData, UpdateLessonData } from "../types";

class LessonsApi extends CrudApi<{ data: CourseLessonResource }, CourseLessonsCollection, CourseLessonFilters, CreateLessonData, UpdateLessonData> {
  constructor() {
    super('/api/', 'course-lessons')
  }
}

export const lessonsApi = new LessonsApi()
