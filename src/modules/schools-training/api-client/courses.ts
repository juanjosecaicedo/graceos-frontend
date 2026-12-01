import { CrudApi } from "@/lib/api/CrudApi";
import {
  CourseResource,
  CoursesCollection,
  CourseFilters,
  CreateCourseData,
  UpdateCourseData,
} from "../types";

class CoursesApi extends CrudApi<
  { message: string; course?: CourseResource; data?: CourseResource },
  CoursesCollection,
  CourseFilters,
  CreateCourseData,
  UpdateCourseData
> {
  constructor() {
    super("/api/", "courses");
  }

  async getById(id: string | number): Promise<CourseResource> {
    const res = await this.request<{ data: CourseResource }>(`${this.resourcePath}/${id}`);
    return res.data;
  }
}

export const coursesApi = new CoursesApi();
