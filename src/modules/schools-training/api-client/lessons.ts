import { CrudApi } from "@/lib/api/CrudApi";
import {
  CourseLessonResource,
  CourseLessonsCollection,
  CourseLessonFilters,
  CreateLessonData,
  UpdateLessonData,
} from "../types";

class LessonsApi extends CrudApi<
  { message: string; course_lesson?: CourseLessonResource; data?: CourseLessonResource },
  CourseLessonsCollection,
  CourseLessonFilters,
  CreateLessonData,
  UpdateLessonData
> {
  constructor() {
    super("/api/", "course-lessons");
  }

  async getById(id: string | number): Promise<CourseLessonResource> {
    const res = await this.request<{ data: CourseLessonResource }>(`${this.resourcePath}/${id}`);
    return res.data;
  }
}

export const lessonsApi = new LessonsApi();
