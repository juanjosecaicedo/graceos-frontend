import { CrudApi } from "@/lib/api/CrudApi";
import { CourseResource, CoursesCollection, CourseFilters, CreateCourseData, UpdateCourseData } from "../types";

class CoursesApi extends CrudApi<{ data: CourseResource }, CoursesCollection, CourseFilters, CreateCourseData, UpdateCourseData> {
  constructor() {
    super('/api/', 'courses')
  }
}

export const coursesApi = new CoursesApi()
