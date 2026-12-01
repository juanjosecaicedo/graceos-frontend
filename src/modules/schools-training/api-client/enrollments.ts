import { CrudApi } from "@/lib/api/CrudApi";
import {
  CourseEnrollmentResource,
  CourseEnrollmentsCollection,
  CourseEnrollmentFilters,
  CreateEnrollmentData,
  UpdateEnrollmentData,
} from "../types";

class EnrollmentsApi extends CrudApi<
  { message: string; course_enrollment?: CourseEnrollmentResource; data?: CourseEnrollmentResource },
  CourseEnrollmentsCollection,
  CourseEnrollmentFilters,
  CreateEnrollmentData,
  UpdateEnrollmentData
> {
  constructor() {
    super("/api/", "course-enrollments");
  }

  async getById(id: string | number): Promise<CourseEnrollmentResource> {
    const res = await this.request<{ data: CourseEnrollmentResource }>(`${this.resourcePath}/${id}`);
    return res.data;
  }
}

export const enrollmentsApi = new EnrollmentsApi();
